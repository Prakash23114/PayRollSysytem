// server.js
const express = require('express');
const mysql = require('mysql2');
const cors = require('cors');
require('dotenv').config();

const app = express();
app.use(cors());
app.use(express.json());

const db = mysql.createPool({
  host: 'localhost',
  user: 'root',
  password: 'yourpassword',
  database: 'payroll_db'
});

// GET: All Employees with calculated Net Salary
app.get('/api/employees', (req, res) => {
  const query = `
    SELECT e.*, s.basic_salary, s.hra, s.da, d.tax, d.pf,
    (s.basic_salary + s.hra + s.da - d.tax - d.pf) AS net_salary
    FROM Employee e
    JOIN Salary s ON e.emp_id = s.emp_id
    JOIN Deductions d ON e.emp_id = d.emp_id`;
  
  db.query(query, (err, results) => {
    if (err) return res.status(500).json(err);
    res.json(results);
  });
});

// POST: Add Employee (Uses Transactions to ensure all 3 tables update)
app.post('/api/employees', (req, res) => {
  const { name, department, designation, basic, hra, da, tax, pf } = req.body;

  db.getConnection((err, connection) => {
    connection.beginTransaction(err => {
      connection.query('INSERT INTO Employee (name, department, designation) VALUES (?, ?, ?)', 
      [name, department, designation], (err, result) => {
        const empId = result.insertId;
        
        connection.query('INSERT INTO Salary VALUES (?, ?, ?, ?)', [empId, basic, hra, da], () => {
          connection.query('INSERT INTO Deductions VALUES (?, ?, ?)', [empId, tax, pf], () => {
            connection.commit(() => {
              connection.release();
              res.json({ message: 'Employee added successfully' });
            });
          });
        });
      });
    });
  });
});

app.listen(5000, () => console.log("Server running on port 5000"));
