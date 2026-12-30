import { Link } from 'react-router-dom';

import logo from '../../assets/images/logo.png';
import NavMenu from './NavMenu';

export default function Header({ navLinks = [] }) {

  return (
    <header className="header">
      <Link to="/">
        <img id="logo" src={logo} alt="Cafe Logo" />
      </Link>

      <nav className="top-nav-menu">
        {navLinks.map((linkData, index) => (
      <NavMenu key={index} {...linkData} />
        ))}
      </nav>
    </header>
  );
}

