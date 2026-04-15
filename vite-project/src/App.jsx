import React, { useState, useMemo, useEffect } from 'react';
import { 
  Users, Wallet, TrendingUp, Search, UserPlus, LayoutDashboard, 
  Eye, X, Moon, Sun
} from 'lucide-react';

const App = () => {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [employees, setEmployees] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedEmp, setSelectedEmp] = useState(null);
  const [darkMode, setDarkMode] = useState(false);

  // 🟢 FORM STATE
  const [formData, setFormData] = useState({
    name: "",
    department: "IT",
    designation: "",
    basic_salary: "",
    hra: "",
    da: "",
    tax: "",
    pf: ""
  });

  // 🔥 FETCH DATA FROM BACKEND
  useEffect(() => {
    fetch("http://localhost:5000/employees")
      .then(res => res.json())
      .then(data => setEmployees(data))
      .catch(err => console.error(err));
  }, []);

  // 🧠 CALCULATE NET SALARY
  const calculateNet = (emp) => {
    return (emp.basic_salary + emp.hra + emp.da) - (emp.tax + emp.pf);
  };

  // 📊 DASHBOARD STATS
  const dashboardStats = useMemo(() => {
    const totalSalary = employees.reduce((acc, emp) => acc + calculateNet(emp), 0);
    return {
      count: employees.length,
      total: totalSalary,
      avg: employees.length ? totalSalary / employees.length : 0
    };
  }, [employees]);

  // 🔍 SEARCH FILTER
  const filteredEmployees = employees.filter(e => 
    e.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    e.department.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // 🟢 HANDLE INPUT
  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.placeholder.toLowerCase()] : e.target.value });
  };

  // 🚀 ADD EMPLOYEE
  const handleSubmit = async () => {
    await fetch("http://localhost:5000/add-employee", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify(formData)
    });

    alert("Employee Added");

    // Refresh data
    const res = await fetch("http://localhost:5000/employees");
    const data = await res.json();
    setEmployees(data);
  };

  return (
    <div className={`min-h-screen flex font-sans transition-colors duration-300 ${darkMode ? 'bg-slate-950 text-slate-100' : 'bg-slate-50 text-slate-900'}`}>
      
      {/* Sidebar */}
      <aside className={`w-64 border-r ${darkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'} hidden lg:block`}>
        <div className="p-8">
          <h1 className="text-2xl font-bold text-blue-600 italic">PayMaster Pro</h1>
        </div>
        <nav className="px-4 space-y-2">
          <NavItem active={activeTab === 'dashboard'} onClick={() => setActiveTab('dashboard')} icon={<LayoutDashboard size={20}/>} label="Dashboard" darkMode={darkMode}/>
          <NavItem active={activeTab === 'employees'} onClick={() => setActiveTab('employees')} icon={<Users size={20}/>} label="Employee List" darkMode={darkMode}/>
          <NavItem active={activeTab === 'add'} onClick={() => setActiveTab('add')} icon={<UserPlus size={20}/>} label="Add Record" darkMode={darkMode}/>
        </nav>
      </aside>

      {/* Main */}
      <main className="flex-1 flex flex-col h-screen overflow-hidden">

        {/* Header */}
        <header className={`h-16 flex items-center justify-between px-8 border-b ${darkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'}`}>
          <div className="relative w-72">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16}/>
            <input
              type="text"
              placeholder="Filter by name or dept..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 rounded-xl text-sm"
            />
          </div>

          <button onClick={() => setDarkMode(!darkMode)}>
            {darkMode ? <Sun/> : <Moon/>}
          </button>
        </header>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-8">

          {/* DASHBOARD */}
          {activeTab === 'dashboard' && (
            <div>
              <div className="grid grid-cols-3 gap-6 mb-8">
                <StatCard label="Total Employees" value={dashboardStats.count} icon={<Users/>}/>
                <StatCard label="Total Salary Paid" value={`₹${dashboardStats.total}`}/>
                <StatCard label="Average Monthly" value={`₹${dashboardStats.avg.toFixed(0)}`}/>
              </div>

              <table className="w-full">
                <thead>
                  <tr>
                    <th>ID</th><th>Name</th><th>Dept</th><th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredEmployees.map(emp => (
                    <tr key={emp.emp_id}>
                      <td>{emp.emp_id}</td>
                      <td>{emp.name}</td>
                      <td>{emp.department}</td>
                      <td>
                        <button onClick={() => setSelectedEmp(emp)}>View</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* ADD FORM */}
          {activeTab === 'add' && (
            <div>
              <input placeholder="name" onChange={handleChange}/>
              <input placeholder="designation" onChange={handleChange}/>
              <input placeholder="basic_salary" onChange={handleChange}/>
              <input placeholder="hra" onChange={handleChange}/>
              <input placeholder="da" onChange={handleChange}/>
              <input placeholder="tax" onChange={handleChange}/>
              <input placeholder="pf" onChange={handleChange}/>
              
              <button onClick={handleSubmit}>Save</button>
            </div>
          )}
        </div>

        {/* MODAL */}
        {selectedEmp && (
          <div>
            <h2>{selectedEmp.name}</h2>
            <p>Net Salary: ₹{calculateNet(selectedEmp)}</p>
            <button onClick={() => setSelectedEmp(null)}>Close</button>
          </div>
        )}
      </main>
    </div>
  );
};

const NavItem = ({ active, icon, label, onClick }) => (
  <button onClick={onClick}>{icon} {label}</button>
);

const StatCard = ({ label, value }) => (
  <div>
    <p>{label}</p>
    <h2>{value}</h2>
  </div>
);

export default App;