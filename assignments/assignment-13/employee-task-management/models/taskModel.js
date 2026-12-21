
import tasks from "../data/tasks.js";

// Keeps IDs unique, even after the last task is deleted
let nextId = Math.max(0, ...tasks.map((task) => task.id)) + 1;

// 1. Get all tasks
export const getAllTasks = () => {
  return tasks;
};

// 2. Get task by ID
export const getTaskById = (id) => {
  return tasks.find((task) => task.id === id);
};

// 3. Create a new task
export const createTask = (taskData) => {
  const newTask = {
    id: nextId++,
    ...taskData
  };

  tasks.push(newTask);

  return newTask;
};

// 4. Update complete task (PUT)
export const updateTask = (id, taskData) => {
  const index = tasks.findIndex((task) => task.id === id);

  if (index === -1) {
    return null;
  }

  tasks[index] = {
    id,
    ...taskData
  };

  return tasks[index];
};

// 5. Update selected fields (PATCH)
export const patchTask = (id, updateData) => {
  const task = tasks.find((task) => task.id === id);

  if (!task) {
    return null;
  }

  Object.assign(task, updateData);

  return task;
};

// 6. Delete task
export const deleteTask = (id) => {
  const index = tasks.findIndex((task) => task.id === id);

  if (index === -1) {
    return null;
  }

  const deletedTask = tasks.splice(index, 1);

  return deletedTask[0];
};

// 7. Filter tasks by status
export const getTasksByStatus = (status) => {
  return tasks.filter(
    (task) => task.status.toLowerCase() === status.toLowerCase()
  );
};

// 8. Filter tasks by priority
export const getTasksByPriority = (priority) => {
  return tasks.filter(
    (task) => task.priority.toLowerCase() === priority.toLowerCase()
  );
};

// 9. Get task summary
export const getTaskSummary = () => {
  return {
    totalTasks: tasks.length,

    pending: tasks.filter(
      (task) => task.status === "Pending"
    ).length,

    inProgress: tasks.filter(
      (task) => task.status === "In Progress"
    ).length,

    completed: tasks.filter(
      (task) => task.status === "Completed"
    ).length
  };
};

// 10. Get tasks by employee
export const getTasksByEmployee = (name) => {
  return tasks.filter(
    (task) => task.assignedTo.toLowerCase() === name.toLowerCase()
  );
};

// 11. Get overdue tasks
export const getOverdueTasks = () => {
  // Local date in YYYY-MM-DD format
  const today = new Date().toLocaleDateString("en-CA");

  return tasks.filter(
    (task) =>
      task.dueDate < today &&
      task.status !== "Completed"
  );
};
