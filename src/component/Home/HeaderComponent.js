import React, { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import '../../css/headercomponent.css';
// import logo from '../../Image/Air-India-Logo_RGB_Pos.png';
// import aixlogo from '../../Image/OIP.webp';
import HomeIcon from '@mui/icons-material/Home';

const HeaderComponent = (props) => {
  const location = useLocation();
  const [activeTab, setActiveTab] = useState(location.pathname);

  useEffect(() => {
    setActiveTab(location.pathname); // Update activeTab when location changes
  }, [location]); // Run this effect whenever the location changes

  // Access the base URL from the environment variable
  const baseUrl = process.env.REACT_APP_BASE_URL;

  return (
    <nav className="navbar">
      <div className='test_logo_name_alignment'>
        <div className="navbar-brand">
           {/* <img src={logo} alt="Airinda Logo" width={110} height={60} />
           <img src={aixlogo} alt="Airinda Logo" width={80} height={50} /> */}
        </div>
        <li className={`nav-item-logo-name`}>
          <p className="nav-link" style={{ color: 'black', fontWeight: 'bolder', borderLeft: '2px solid black', paddingLeft: '5px' }}>
            Welcome {props.myName}
          </p>
        </li>
      </div>
      <ul className="navbar-nav">
        <li className={`nav-item`}>
          <a
            className="nav-link"
            style={{ textDecoration: 'none' }}
            href={`${baseUrl}/logout`} // Use base URL for logout
            title="Logout of your account" // Tooltip for Log out
          >
            <span style={{ color: '#ba0e29', textDecoration: 'none' }}>Logout</span>
          </a>
        </li>
        <li className={`nav-item`}>
          <a
            className="nav-link"
            style={{ color: '#ba0e29', textDecoration: 'none' }}
            href="https://portal.us.bn.cloud.ariba.com/dashboard/home"
            title="Click to redirect to the Ariba Home Page" // Tooltip for Home
          >
            <HomeIcon color='black'/>
          </a>
        </li>
      </ul>
    </nav>
  );
};

export default HeaderComponent;