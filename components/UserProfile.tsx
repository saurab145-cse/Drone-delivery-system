import React, { useState, useEffect } from 'react';

// Define what the User data looks like coming from API
interface UserData {
  name: string;
  email: string;
  orderHistory: any[];
}

const UserProfile: React.FC = () => {
  const [loading, setLoading] = useState(true);
  
  // State for User Data
  const [user, setUser] = useState<UserData>({
    name: '',
    email: '',
    orderHistory: []
  });

  // Static Avatar Image
  const avatarUrl = "https://cdn-icons-png.flaticon.com/512/149/149071.png";

  useEffect(() => {
    fetchUserProfile();
  }, []);

  const fetchUserProfile = async () => {
    try {
      const storedUser = localStorage.getItem('skydash_user');
      if (!storedUser) {
        setLoading(false);
        return;
      }

      const { email } = JSON.parse(storedUser);
      const response = await fetch(`http://localhost:5000/user/${email}`);
      const data = await response.json();

      if (response.ok) {
        const reversedHistory = data.orderHistory ? [...data.orderHistory].reverse() : [];
        setUser({ ...data, orderHistory: reversedHistory });
      } else {
        console.error("Failed to fetch profile");
      }
    } catch (error) {
      console.error("Error connecting to server:", error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Cancelled':
        return 'bg-red-100 text-red-600'; 
      case 'In Transit':
        return 'bg-blue-100 text-blue-600'; 
      case 'Delivered':
        return 'bg-emerald-100 text-emerald-600'; 
      default:
        return 'bg-slate-100 text-slate-600'; 
    }
  };

  // 👇 UPDATED LOGIC: Only count 'Delivered' orders
  const validOrdersCount = user.orderHistory?.filter(order => order.status === 'Delivered').length || 0;
  const totalPoints = validOrdersCount * 20;

  if (loading) return <div className="p-12 text-center">Loading Profile...</div>;

  return (
    <div className="max-w-7xl mx-auto px-4 py-12">
      <div className="grid lg:grid-cols-3 gap-8">
        {/* Profile Card */}
        <div className="bg-white rounded-3xl p-8 border border-slate-100 shadow-sm h-fit">
          <div className="flex flex-col items-center text-center mb-8">
            
            {/* Simple Avatar Display */}
            <div className="mb-4">
              <img 
                src={avatarUrl} 
                className="w-28 h-28 rounded-full border-4 border-slate-50 object-cover" 
                alt="Avatar" 
              />
            </div>
            
            <h2 className="text-2xl font-bold">{user.name || "Guest User"}</h2>
            <p className="text-slate-500">{user.email || "No email linked"}</p>
          </div>

          <div className="grid grid-cols-2 gap-4 mb-8">
            <div className="text-center border-r border-slate-100">
              <p className="text-xl font-black text-slate-900">{user.orderHistory?.length || 0}</p>
              <p className="text-[10px] font-bold text-slate-400 uppercase">Total Orders</p>
            </div>
            <div className="text-center">
              <p className="text-xl font-black text-amber-600">{totalPoints}</p>
              <p className="text-[10px] font-bold text-slate-400 uppercase">Points</p>
            </div>
          </div>

          <div className="space-y-3">
            <button 
              className="w-full py-3 bg-white text-rose-600 border border-rose-100 rounded-xl font-bold hover:bg-rose-50 transition-colors"
              onClick={() => {
                localStorage.removeItem('skydash_user');
                localStorage.removeItem('skydash_auth');
                window.location.reload();
              }}
            >
              Sign Out
            </button>
          </div>
        </div>

        {/* Delivery History Section */}
        <div className="lg:col-span-2 bg-white rounded-3xl p-8 border border-slate-100 shadow-sm flex flex-col h-[600px]">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-xl font-bold">Delivery History</h3>
          </div>

          <div className="space-y-4 overflow-y-auto pr-2 custom-scrollbar flex-grow">
            {(!user.orderHistory || user.orderHistory.length === 0) ? (
              <div className="flex flex-col items-center justify-center h-full text-slate-400">
                <p>No orders placed yet.</p>
              </div>
            ) : (
              user.orderHistory.map((item, index) => (
                <div key={index} className="group p-4 rounded-2xl bg-slate-50 border border-transparent hover:border-indigo-100 transition-all">
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 bg-white rounded-xl flex items-center justify-center text-indigo-600 shadow-sm">
                        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" /></svg>
                      </div>
                      <div>
                        <h4 className="font-bold text-slate-900">{item.orderId || `Order #${index+1}`}</h4>
                        <p className="text-xs text-slate-500">
                          {Array.isArray(item.items) ? item.items.join(", ") : item.items}
                        </p>
                      </div>
                    </div>
                    
                    <div className="flex items-center justify-between md:justify-end gap-8">
                      <div className="text-right">
                        <p className="text-sm font-bold text-slate-900">₹{item.total || 0}</p>
                        <p className="text-[10px] text-slate-400 font-medium">
                          {item.date ? new Date(item.date).toLocaleDateString() : 'Date N/A'}
                        </p>
                      </div>
                      
                      <span className={`px-3 py-1 rounded-full text-[10px] font-bold ${getStatusColor(item.status || "Pending")}`}>
                        {item.status || "Pending"}
                      </span>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default UserProfile;