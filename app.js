const express = require('express')
const app = express()
const {open} = require('sqlite')
const sql3 = require('sqlite3')
const path = require('path')
const dbpath = path.join(__dirname, 'todoApplication.db')
let db = null
app.use(express.json())
const connecting = async () => {
  try {
    db = await open({filename: dbpath, driver: sql3.Database})
    app.listen(3000, () => {
      console.log('server started')
    })
  } catch (e) {
    process.exit(1)
  }
}
connecting()

app.get('/todos/', async (request, response) => {
  const {status, priority, search_q = ''} = request.query

  let getTodoQuery = ''

  // Scenario 3
  if (status !== undefined && priority !== undefined) {
    getTodoQuery = `
      SELECT *
      FROM todo
      WHERE status='${status}'
      AND priority='${priority}';
    `
  }

  // Scenario 1
  else if (status !== undefined) {
    getTodoQuery = `
      SELECT *
      FROM todo
      WHERE status='${status}';
    `
  }

  // Scenario 2
  else if (priority !== undefined) {
    getTodoQuery = `
      SELECT *
      FROM todo
      WHERE priority='${priority}';
    `
  }

  // Scenario 4
  else if (search_q !== '') {
    getTodoQuery = `
      SELECT *
      FROM todo
      WHERE todo LIKE '%${search_q}%';
    `
  }

  const todosArray = await db.all(getTodoQuery)

  response.send(todosArray)
})
app.get('/todos/:todoId/', async (request, response) => {
  const {todoId} = request.params
  const query = `select * from todo where id=${todoId}`
  const result = await db.get(query)
  response.send(result)
})
app.post('/todos/', async (request, response) => {
  const {id, todo, priority, status} = request.body
  const query = `insert into todo (id,todo,priority,status)values
  (${id},"${todo}","${priority}","${status}");`
  const result = await db.run(query)
  response.send('Todo Successfully Added')
})

app.put('/todos/:todoId/', async (request, response) => {
  const {todo, priority, status} = request.body
  const {todoId} = request.params

  if (status !== undefined) {
    query = `update todo set status="${status}" where id=${todoId}`
    result = await db.run(query)
    response.send('Status Updated')
  } else if (priority !== undefined) {
    query = `update todo set priority="${priority}" where id=${todoId}`
    result = await db.run(query)
    response.send('Priority Updated')
  } else if (todo !== undefined) {
    query = `update todo set todo="${todo}" where id=${todoId}`
    result = await db.run(query)
    response.send('Todo Updated')
  }
})
app.delete('/todos/:todoId/', async (request, response) => {
  const {todoId} = request.params
  const query = `delete from todo where id=${todoId}`
  const result = await db.run(query)
  response.send('Todo Deleted')
})

module.exports = app
