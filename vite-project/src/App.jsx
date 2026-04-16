import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Users, Wallet, TrendingUp, Search, PlusCircle, Eye } from 'lucide-react';

const App = () => {
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    fetchEmployees();
  }, []);

  const fetchEmployees = async () => {
    try {
      const res = await axios.get('http://localhost:5000/api/employees');
      setEmployees(res.data);
      setLoading(false);
    } catch (err) {
      console.error("Error fetching data", err);
    }
  };

  const filtered = employees.filter(e => 
    e.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    e.department.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const stats = {
    totalPaid: employees.reduce((sum, e) => sum + parseFloat(e.net_salary), 0),
    avg: employees.length ? (employees.reduce((sum, e) => sum + parseFloat(e.net_salary), 0) / employees.length) : 0
  };

  return (
    <div className="min-h-screen bg-slate-50 p-4 md:p-8 font-sans">
      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
        <Card title="Total Staff" value={employees.length} icon={<Users className="text-blue-600"/>} />
        <Card title="Total Payroll" value={`₹${stats.totalPaid.toLocaleString()}`} icon={<Wallet className="text-emerald-600"/>} />
        <Card title="Average Net" value={`₹${stats.avg.toFixed(0)}`} icon={<TrendingUp className="text-indigo-600"/>} />
      </div>

      {/* Main Table Section */}
      <div className="bg-white rounded-3xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="p-6 border-b border-slate-100 flex flex-col md:flex-row justify-between items-center gap-4">
          <h2 className="text-xl font-bold text-slate-800">Payroll Directory</h2>
          <div className="relative w-full md:w-72">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
            <input 
              className="w-full pl-10 pr-4 py-2 bg-slate-100 border-none rounded-xl text-sm outline-none focus:ring-2 focus:ring-blue-500" 
              placeholder="Search employee..."
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>

        <table className="w-full text-left">
          <thead className="bg-slate-50 text-slate-500 text-xs uppercase font-bold tracking-wider">
            <tr>
              <th className="px-6 py-4">ID</th>
              <th className="px-6 py-4">Name</th>
              <th className="px-6 py-4">Department</th>
              <th className="px-6 py-4 text-right">Net Salary</th>
              <th className="px-6 py-4 text-center">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filtered.map(emp => (
              <tr key={emp.emp_id} className="hover:bg-slate-50/80 transition-colors">
                <td className="px-6 py-4 text-sm font-mono text-slate-400">#{emp.emp_id}</td>
                <td className="px-6 py-4 font-semibold text-slate-700">{emp.name}</td>
                <td className="px-6 py-4">
                  <span className="px-2 py-1 bg-blue-50 text-blue-600 text-xs rounded-md font-bold uppercase">{emp.department}</span>
                </td>
                <td className="px-6 py-4 text-right font-bold text-slate-900">₹{parseFloat(emp.net_salary).toLocaleString()}</td>
                <td className="px-6 py-4 text-center">
                  <button className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg"><Eye size={18}/></button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

const Card = ({ title, value, icon }) => (
  <div className="bg-white p-6 rounded-[2rem] border border-slate-100 shadow-sm flex items-center justify-between">
    <div>
      <p className="text-slate-500 text-sm font-medium mb-1">{title}</p>
      <h3 className="text-2xl font-black text-slate-800">{value}</h3>
    </div>
    <div className="p-4 bg-slate-50 rounded-2xl">{icon}</div>
  </div>
);

export default App;
