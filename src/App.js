import { Routes, Route, BrowserRouter } from 'react-router-dom';
import { useEffect, useState } from 'react';
import HeaderComponent from './component/Home/HeaderComponent';
import InvoiceStatus from './component/InvoiceStatus/Invoicestatus';
import AdminInvoiceStatus from './component/AdminInvoiceStatus';
import NotFoundPage from './component/Home/NotFoundPage.js';
import axios from 'axios';

function App() {
  const [myName, setMyName] = useState("");
  const [vendorType, setVendorType] = useState("");
  const [token, setToken] = useState(null);  
  const [loading, setLoading] = useState(true);
  const baseUrl = process.env.REACT_APP_BASE_URL;
  const TokenUrl = process.env.REACT_APP_TOKEN_URL;


  useEffect(() => {
    const fetchData = async () => {
      try {
        axios.defaults.withCredentials = true;
         console.log("token url",TokenUrl)
        const res1 = await axios.get(`${TokenUrl}`);
        const token = res1.data.token;
        setToken(token);

        const res2 = await axios.get(`${baseUrl}/profile/myProfile`, {
          withCredentials: true,
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        setMyName(res2.data.Name);
        setVendorType(res2.data.VendorType);
        console.log("data from myProfile", res2.data);
      } catch (error) {
        console.error("Error fetching data:", error);
      } finally {
       setLoading(false);
      }
    };

    fetchData();
  }, []);

  const redirectToLogin = async () => {
   // window.location.href = `${baseUrl}/login`;
  }

  return (
    <BrowserRouter>
      <div className='master_div_mainpage'>
        <HeaderComponent myName={myName} />
        <Routes>
          <Route path='/404' element={<NotFoundPage />} />
          {/* <Route path='/404' element={<InvoiceStatus vendorType={vendorType} token={token} loading={loading} />} /> */}
          <Route path='/' element={<InvoiceStatus vendorType={vendorType} token={token} loading={loading} />} />
          <Route path='/admin' element={<AdminInvoiceStatus vendorType={vendorType} token={token} loading={loading} />} />
        </Routes>
      </div>
    </BrowserRouter>
  );
}

export default App;