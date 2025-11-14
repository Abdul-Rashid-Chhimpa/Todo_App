
    const todoInput     = document.getElementById("input");
    const submitBtn     = document.getElementById("add-todo-btn");
    const orderList     = document.getElementById("list-data");
    const totalTaskEl   = document.getElementById("total-task");
    const pendingEl     = document.getElementById("pending");
    const completeEl    = document.getElementById("complete");

 
    let todos = [];          // { id, text, completed }
    let nextId = 0;
    let pendingCount = 0;
    let completedCount = 0;

   
    const STORAGE_KEY = "todoItems";

    const saveToStorage = () => {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(todos));
    };

    const loadFromStorage = () => {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return;

      todos = JSON.parse(raw);
      nextId = todos.length ? Math.max(...todos.map(t => t.id)) + 1 : 0;

      // count initial status
      pendingCount = todos.filter(t => !t.completed).length;
      completedCount = todos.filter(t => t.completed).length;

      renderAll();
      updateCounters();
    };

    const renderAll = () => {
      orderList.innerHTML = "";
      todos.forEach((todo, idx) => appendTodoItem(todo, idx + 1));
    };

    const appendTodoItem = (todo, serial) => {
      const li = document.createElement("li");
      li.dataset.id = todo.id;

      const statusClass = todo.completed ? "completed" : "pending";
      const statusText  = todo.completed ? "Completed" : "Pending";

      li.innerHTML = `
        <span class="serial-number">${serial}</span>
        <div class="input-item">
          <input type="checkbox" class="checkbox" ${todo.completed ? "checked" : ""}>
          <p>${todo.text}</p>
        </div>
        <div class="status">
          <span class="${statusClass}">${statusText}</span>
        </div>
        <div class="action">
          <button class="edit">Edit</button>
          <button class="delete">Delete</button>
        </div>
      `;

  
      const checkbox = li.querySelector(".checkbox");
      checkbox.addEventListener("change", () => toggleComplete(todo.id, checkbox.checked, li));

      li.querySelector(".delete").addEventListener("click", () => deleteTodo(todo.id, li));
      li.querySelector(".edit").addEventListener("click", () => editTodo(todo.id, li));

      orderList.appendChild(li);
    };

 
    const updateCounters = () => {
      totalTaskEl.textContent = todos.length;
      pendingEl.textContent   = pendingCount;
      completeEl.textContent  = completedCount;
    };


    const addTodo = () => {
      const text = todoInput.value.trim();
      if (!text) { alert("Please enter a task"); return; }

      const newTodo = { id: nextId++, text, completed: false };
      todos.push(newTodo);
      pendingCount++;

      appendTodoItem(newTodo, todos.length);
      updateCounters();
      saveToStorage();

      todoInput.value = "";
    };

    const toggleComplete = (id, isChecked, li) => {
      const todo = todos.find(t => t.id === id);
      if (!todo) return;

      const wasCompleted = todo.completed;
      todo.completed = isChecked;

    
      if (isChecked && !wasCompleted) {
        pendingCount--;
        completedCount++;
      } else if (!isChecked && wasCompleted) {
        completedCount--;
        pendingCount++;
      }

      // update UI of this row only
      const statusSpan = li.querySelector(".status span");
      statusSpan.textContent = isChecked ? "Completed" : "Pending";
      statusSpan.className = isChecked ? "completed" : "pending";

      updateCounters();
      saveToStorage();
    };

    const deleteTodo = (id, li) => {
      const todo = todos.find(t => t.id === id);
      if (todo && !todo.completed) pendingCount--;
      if (todo && todo.completed) completedCount--;

      todos = todos.filter(t => t.id !== id);
      li.remove();

      // Re-number serials
      Array.from(orderList.children).forEach((child, i) => {
        child.querySelector(".serial-number").textContent = i + 1;
      });

      updateCounters();
      saveToStorage();
    };

    const editTodo = (id, li) => {
      const p = li.querySelector("p");
      const currentText = p.textContent;

      const input = document.createElement("input");
      input.type = "text";
      input.value = currentText;
      input.style.width = "100%";

      p.replaceWith(input);
      input.focus();
      input.select();

      const finishEdit = () => {
        const newText = input.value.trim();
        if (newText === "") {
          alert("Task cannot be empty");
          input.value = currentText;
          return;
        }

        const todo = todos.find(t => t.id === id);
        if (todo) todo.text = newText;

        const newP = document.createElement("p");
        newP.textContent = newText;
        input.replaceWith(newP);

        saveToStorage();
      };

      input.addEventListener("blur", finishEdit);
      input.addEventListener("keypress", e => {
        if (e.key === "Enter") finishEdit();
      });
    };


    submitBtn.addEventListener("click", e => {
      e.preventDefault();
      addTodo();
    });

    todoInput.addEventListener("keypress", e => {
      if (e.key === "Enter") {
        e.preventDefault();
        addTodo();
      }
    });

    loadFromStorage();
  