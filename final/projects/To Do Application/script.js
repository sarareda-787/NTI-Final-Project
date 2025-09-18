document.addEventListener("DOMContentLoaded", function (event) {
    var todoForm = document.getElementById("todo-form");
    var pendingList = document.getElementById("pending-list");
    var completedList = document.getElementById("completed-list");
    var todoStatus = document.getElementById("todo-status");
    var todoTitle = document.getElementById("todo-title");
    var todoDate = document.getElementById("todo-date");
    var submitBtn = document.getElementById("submit-btn");
    let inputSearch = document.getElementById("todo-title-search");

    var todoList = JSON.parse(localStorage.getItem("todoList")) || [];
    let originalTodoList = [...todoList];
    let currentTodoId = 0;
    let selectedTodoToEdit = {};

    function fetchTodo() {
        const API_URL = "https://jsonplaceholder.typicode.com/todos?_start=0&_limit=8";
        fetch(API_URL)
            .then(response => response.json())
            .then(todos => {
                const today = new Date().toISOString().split('T')[0];
                todoList = todos.map(todo => ({ ...todo, date: today }));
                originalTodoList = [...todoList];
                renderTodoList();
            });
    }

    fetchTodo();

    function generateNewTaskId() {
        return todoList.length > 0 ? Math.max(...todoList.map(todo => todo.id)) + 1 : 1;
    }

    function deleteTodo(id) {
        todoList = todoList.filter(todo => todo.id !== id);
        originalTodoList = [...todoList];
        renderTodoList();
    }

    function toggleComplete(id) {
        todoList = todoList.map(todo => todo.id === id ? { ...todo, completed: !todo.completed } : todo);
        renderTodoList();
    }

    function editTodo(todoId) {
        const selectedTodo = todoList.find(todo => todo.id === todoId);
        if (!selectedTodo) return;

        currentTodoId = selectedTodo.id;
        selectedTodoToEdit = selectedTodo;

        todoTitle.value = selectedTodo.title;
        todoDate.value = selectedTodo.date;
        todoStatus.checked = selectedTodo.completed;

        submitBtn.innerText = "Edit Todo";
    }

    function renderTodoList() {
        completedList.innerHTML = "";
        pendingList.innerHTML = "";

        todoList.forEach(todo => {
            var newLi = document.createElement("li");
            newLi.className = "list-group-item todo-item";
            newLi.style.backgroundColor = todo.completed ? "gray" : "white";

            newLi.innerHTML = `
            <div>
                <span class="${todo.completed ? "done" : ""}">
                    ${todo.id}. ${todo.title} - ${todo.date}
                </span>
                <div>
                    <button onclick="handleToggleComplete(${todo.id})" class="btn btn-success btn-sm me-2">
                        ${todo.completed ? "Undo" : "Complete"}
                    </button> 
                    <button onclick="handleEditTodo(${todo.id})" ${todo.completed ? "disabled" : ""} 
                            class="btn btn-warning btn-sm me-2">
                        Edit
                    </button>
                    <button onclick="handleDeleteTodo(${todo.id})" class="btn btn-danger btn-sm me-2">
                        Delete
                    </button>
                </div>
            </div>
            `;

            if (todo.completed) {
                completedList.appendChild(newLi);
            } else {
                pendingList.appendChild(newLi);
            }
        });
    }

    todoForm.addEventListener("submit", function (event) {
        event.preventDefault();

        if (currentTodoId === 0) {
            var newTodo = {
                id: generateNewTaskId(),
                title: todoTitle.value,
                date: todoDate.value,
                completed: todoStatus.checked,
            };
            todoList.push(newTodo);
            originalTodoList.push(newTodo);
        } else {
            selectedTodoToEdit.title = todoTitle.value;
            selectedTodoToEdit.date = todoDate.value;
            selectedTodoToEdit.completed = todoStatus.checked;

            submitBtn.innerText = "Add Todo";
            currentTodoId = 0;
            selectedTodoToEdit = null;
        }

        todoForm.reset();
        renderTodoList();
    });

    inputSearch.addEventListener("input", (event) => {
        const { value } = event.target;
        if (value.length > 3) {
            todoList = originalTodoList.filter((todoItem) =>
                todoItem.title.toLowerCase().includes(value.toLowerCase())
            );
        } else {
            todoList = [...originalTodoList];
        }
        renderTodoList();
    });

    window.handleDeleteTodo = deleteTodo;
    window.handleToggleComplete = toggleComplete;
    window.handleEditTodo = editTodo;
});