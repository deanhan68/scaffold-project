// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

/// @title AssignmentsManager
/// @notice DApp для учёта выполнения заданий студентами с загрузкой файлов (CID) и начислением рейтинга
contract AssignmentsManager {

    address public teacher;

    struct Task {
        uint256 id;
        string title;
        string description;
        bool isActive;
    }

    struct Submission {
        bool submitted;
        bool confirmed;
        string fileCID;
    }

    uint256 public tasksCount;

    mapping(uint256 => Task) public tasks;
    mapping(uint256 => mapping(address => Submission)) public submissions;
    mapping(address => uint256) public rating;
    mapping(uint256 => address[]) public taskSubmitters;

    /// @notice Список всех студентов, которые когда-либо получили подтверждение
    address[] public studentsList;

    /// @notice Быстрая проверка, добавлен ли студент в список
    mapping(address => bool) public isStudentKnown;

    event TaskCreated(uint256 indexed taskId, string title, string description);
    event WorkSubmitted(uint256 indexed taskId, address indexed student, string fileCID);
    event WorkConfirmed(uint256 indexed taskId, address indexed student, uint256 addedPoints, uint256 newRating);
    event TaskActiveStatusChanged(uint256 indexed taskId, bool isActive);

    modifier onlyTeacher() {
        require(msg.sender == teacher, "Only teacher can call this");
        _;
    }

    modifier taskExists(uint256 taskId) {
        require(taskId > 0 && taskId <= tasksCount, "Task does not exist");
        _;
    }

    constructor() {
        teacher = msg.sender;
    }

    function createTask(
        string calldata title,
        string calldata description
    )
        external
        onlyTeacher
        returns (uint256 taskId)
    {
        require(bytes(title).length > 0, "Title is required");
        require(bytes(description).length > 0, "Description is required");

        tasksCount++;
        taskId = tasksCount;

        tasks[taskId] = Task({
            id: taskId,
            title: title,
            description: description,
            isActive: true
        });

        emit TaskCreated(taskId, title, description);
    }

    function setTaskActiveStatus(uint256 taskId, bool isActive)
        external
        onlyTeacher
        taskExists(taskId)
    {
        tasks[taskId].isActive = isActive;
        emit TaskActiveStatusChanged(taskId, isActive);
    }

    function submitWork(uint256 taskId, string calldata fileCID)
        external
        taskExists(taskId)
    {
        require(tasks[taskId].isActive, "Task is not active");
        require(bytes(fileCID).length > 0, "File CID is required");

        Submission storage sub = submissions[taskId][msg.sender];
        require(!sub.submitted, "Work already submitted");

        sub.submitted = true;
        sub.confirmed = false;
        sub.fileCID = fileCID;
        taskSubmitters[taskId].push(msg.sender);

        emit WorkSubmitted(taskId, msg.sender, fileCID);
    }

    function confirmWork(
        uint256 taskId,
        address student,
        uint256 points
    )
        external
        onlyTeacher
        taskExists(taskId)
    {
        require(student != address(0), "Invalid student");
        require(points > 0, "Points must be > 0");

        Submission storage sub = submissions[taskId][student];

        require(sub.submitted, "Work not submitted");
        require(!sub.confirmed, "Work already confirmed");

        // Подтверждение
        sub.confirmed = true;

        // Начисление баллов
        rating[student] += points;

        // Если студент получает баллы впервые — добавляем в список
        if (!isStudentKnown[student]) {
            studentsList.push(student);
            isStudentKnown[student] = true;
        }

        emit WorkConfirmed(taskId, student, points, rating[student]);
    }

    function getTask(uint256 taskId)
        external
        view
        taskExists(taskId)
        returns (Task memory)
    {
        return tasks[taskId];
    }

    function getAllTasks()
        external
        view
        returns (Task[] memory)
    {
        Task[] memory result = new Task[](tasksCount);
        for (uint256 i = 0; i < tasksCount; i++) {
            result[i] = tasks[i + 1];
        }
        return result;
    }

    function getSubmission(uint256 taskId, address student)
        external
        view
        taskExists(taskId)
        returns (Submission memory)
    {
        return submissions[taskId][student];
    }

    function getSubmitters(uint256 taskId)
        external
        view
        taskExists(taskId)
        returns (address[] memory)
    {
        return taskSubmitters[taskId];
    }

    /// @notice Получить массив всех студентов
    function getAllStudents() external view returns (address[] memory) {
        return studentsList;
    }

    function getRating(address student)
        external
        view
        returns (uint256)
    {
        return rating[student];
    }
}