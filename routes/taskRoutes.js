const express = require('express');
const { createTask, getAllTasks, getTask, updateTask, deleteTask } = require('../controller/taskController');

const router = express.Router();
router.route('/').post(createTask).get(getAllTasks);
router.route('/:id').get(getTask).put(updateTask).patch(updateTask).delete(deleteTask);

module.exports = router;
