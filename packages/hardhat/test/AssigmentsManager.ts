import { expect } from "chai";
import { ethers } from "hardhat";

describe("AssignmentsManager", function () {
  let contract: any;
  let teacher: any;
  let student1: any;
  let student2: any;

  beforeEach(async () => {
    [teacher, student1, student2] = await ethers.getSigners();

    const Factory = await ethers.getContractFactory("AssignmentsManager", teacher);
    contract = await Factory.deploy();
    await contract.waitForDeployment();
  });

  // TEST 1 — Создание задания + событие TaskCreated
  it("should create a task and emit TaskCreated event", async () => {
    const tx = await contract.createTask("Title 1", "Description 1");

    await expect(tx)
      .to.emit(contract, "TaskCreated")
      .withArgs(1, "Title 1", "Description 1");

    const task = await contract.getTask(1);
    expect(task.id).to.equal(1);
    expect(task.title).to.equal("Title 1");
    expect(task.description).to.equal("Description 1");
    expect(task.isActive).to.equal(true);
  });

  // TEST 2 — Отправка работы студентом
  // Проверяем write-функцию submitWork
  it("should allow student to submit work", async () => {
    await contract.createTask("Task", "Desc");

    const cid = "ipfs://example-cid-123";

    const tx = await contract.connect(student1).submitWork(1, cid);

    await expect(tx)
      .to.emit(contract, "WorkSubmitted")
      .withArgs(1, student1.address, cid);

    const submission = await contract.getSubmission(1, student1.address);

    expect(submission.submitted).to.equal(true);
    expect(submission.confirmed).to.equal(false);
    expect(submission.fileCID).to.equal(cid);
  });

  // TEST 3 — Подтверждение работы + событие WorkConfirmed
  it("should confirm work and update rating", async () => {
    await contract.createTask("T", "D");

    const cid = "ipfs://example";
    await contract.connect(student1).submitWork(1, cid);

    const tx = await contract.confirmWork(1, student1.address, 10);

    await expect(tx)
      .to.emit(contract, "WorkConfirmed")
      .withArgs(1, student1.address, 10, 10);

    const rating = await contract.getRating(student1.address);
    expect(rating).to.equal(10);

    const submission = await contract.getSubmission(1, student1.address);
    expect(submission.confirmed).to.equal(true);
  });

  // TEST 4 — Ошибка: повторная отправка работы запрещена
  // (require -> revert)
  it("should revert if student submits twice", async () => {
    await contract.createTask("T2", "D2");

    await contract.connect(student1).submitWork(1, "cid1");

    await expect(
      contract.connect(student1).submitWork(1, "cid2")
    ).to.be.revertedWith("Work already submitted");
  });

  // TEST 5 — Ошибка: подтверждать может только преподаватель
  it("should revert if non-teacher tries to confirm", async () => {
    await contract.createTask("T3", "D3");
    await contract.connect(student1).submitWork(1, "cid");

    await expect(
      contract.connect(student1).confirmWork(1, student1.address, 10)
    ).to.be.revertedWith("Only teacher can call this");
  });
});