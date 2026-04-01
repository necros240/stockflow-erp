import { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, NavLink } from 'react-router-dom';
import { getInventory, addItemToInventory, updateItemField, deleteItem } from './services/inventoryService'; // Added deleteItem
import './App.css';

// --- COMPONENTS ---

const Navbar = () => (
  <nav className="navbar">
    <div className="nav-logo">StockFlow 📦</div>
    <div className="nav-links">
      <NavLink to="/" end>Home</NavLink>
      <NavLink to="/dashboard">Dashboard</NavLink>
      <NavLink to="/about">About</NavLink>
    </div>
  </nav>
);

const Home = () => (
  <div className="page home-page">
    <section className="hero">
      <h1>Streamline Your Supply Chain</h1>
      <p>The lightweight ERP solution for small e-commerce heroes. Track stock, analyze trends, and never miss a restock again.</p>
      <NavLink to="/dashboard" className="btn-primary">Open My Dashboard</NavLink>
    </section>
  </div>
);

const About = () => (
  <div className="page about-page">
    <div className="card">
      <h2>About StockFlow</h2>
      <p>StockFlow was built to bridge the gap between "too many spreadsheets" and "too expensive software."</p>
      <ul className="about-list">
        <li><strong>Real-time:</strong> Powered by Firebase for instant updates.</li>
        <li><strong>Insightful:</strong> Visual trends to see what's actually selling.</li>
        <li><strong>Efficient:</strong> Deduplication and threshold alerts built-in.</li>
      </ul>
    </div>
  </div>
);

const Dashboard = () => {
  const [inventory, setInventory] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [newItemName, setNewItemName] = useState('');
  const [newQuantity, setNewQuantity] = useState('');
  const [newThreshold, setNewThreshold] = useState('');

  useEffect(() => {
    const loadData = async () => {
      try {
        const data = await getInventory();
        setInventory(data);
      } catch {
        setInventory([]);
      }
    };
    loadData();
  }, []);

  const handleAddItem = async (e) => {
    e.preventDefault();
    const existingItem = inventory.find(i => i.name.toLowerCase() === newItemName.toLowerCase());
    if (existingItem) {
      if (window.confirm(`${newItemName} exists. Add stock?`)) {
        handleAdjust(existingItem.id, 'quantity', Number(newQuantity));
        setNewItemName(''); setNewQuantity(''); setNewThreshold('');
      }
      return;
    }
    try {
      const addedItem = await addItemToInventory(newItemName, newQuantity, newThreshold);
      setInventory(prev => [...prev, addedItem]);
      setNewItemName(''); setNewQuantity(''); setNewThreshold('');
    } catch { alert("Error adding item."); }
  };

  const handleAdjust = async (itemId, field, amount) => {
    try {
      await updateItemField(itemId, field, amount, true);
      setInventory(prev => prev.map(item => item.id === itemId ? { ...item, [field]: item[field] + amount } : item));
    } catch { alert("Update failed."); }
  };

  const handleDelete = async (itemId) => {
    if (window.confirm("Delete this item permanently?")) {
      try {
        await deleteItem(itemId); // Assumes you add this to service
        setInventory(prev => prev.filter(item => item.id !== itemId));
      } catch { alert("Delete failed."); }
    }
  };

  const filteredInventory = inventory.filter(item => 
    item.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const lowStockItems = inventory.filter(item => item.quantity <= item.threshold);

  return (
    <div className="page dashboard-page">
      <main className="erp-grid">
        <section className="card dashboard-sidebar">
          <h2>Insights</h2>
          <div className="stats-grid">
            <div className="stat-box"><h3>Total</h3><p className="stat-number">{inventory.length}</p></div>
            <div className="stat-box alert"><h3>Low</h3><p className="stat-number">{lowStockItems.length}</p></div>
          </div>
          <div className="sales-trends">
            <h3>Sales</h3>
            <div className="chart-container">
              {inventory.slice(0, 5).map(item => (
                <div key={item.id} className="bar-group">
                  <div className="bar" style={{ height: `${Math.min((item.sales / 100) * 100, 100)}%` }}></div>
                  <span className="bar-label">{item.name.substring(0, 4)}</span>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="card inventory-manager">
          <div className="inventory-header">
            <h2>Inventory</h2>
            <input 
              type="text" className="search-bar" placeholder="Search products..." 
              value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} 
            />
          </div>
          
          <form className="add-item-form" onSubmit={handleAddItem}>
            <input type="text" placeholder="Name" value={newItemName} onChange={(e) => setNewItemName(e.target.value)} required />
            <input type="number" placeholder="Qty" value={newQuantity} onChange={(e) => setNewQuantity(e.target.value)} required />
            <input type="number" placeholder="Min" value={newThreshold} onChange={(e) => setNewThreshold(e.target.value)} required />
            <button type="submit">Add</button>
          </form>

          <table className="inventory-table">
            <thead>
              <tr><th>Product</th><th>Stock</th><th>Min</th><th>Status</th><th></th></tr>
            </thead>
            <tbody>
              {filteredInventory.map((item) => {
                const isLow = item.quantity <= item.threshold;
                return (
                  <tr key={item.id} className={isLow ? 'row-warning' : ''}>
                    <td><strong>{item.name}</strong></td>
                    <td>
                      <div className="adjuster">
                        <button onClick={() => handleAdjust(item.id, 'quantity', -1)}>-</button>
                        <span>{item.quantity}</span>
                        <button onClick={() => handleAdjust(item.id, 'quantity', 1)}>+</button>
                      </div>
                    </td>
                    <td>
                      <div className="adjuster">
                        <button onClick={() => handleAdjust(item.id, 'threshold', -1)}>-</button>
                        <span>{item.threshold}</span>
                        <button onClick={() => handleAdjust(item.id, 'threshold', 1)}>+</button>
                      </div>
                    </td>
                    <td>{isLow ? <span className="badge warning">Low</span> : <span className="badge safe">OK</span>}</td>
                    <td><button className="btn-delete" onClick={() => handleDelete(item.id)}>×</button></td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </section>
      </main>
    </div>
  );
};

function App() {
  return (
    <Router>
      <div className="app-shell">
        <Navbar />
        <div className="content-container">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/about" element={<About />} />
          </Routes>
        </div>
      </div>
    </Router>
  );
}

export default App;