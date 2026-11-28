import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { FiHome, FiList, FiSend, FiTrendingUp, FiShoppingBag } from 'react-icons/fi';

// Earn, Market, Learn and Help live in the Home screen's "Explore" section
// and the More menu, keeping the bar to the 5 core banking actions.
const LEFT = [
    { path: '/', label: 'Home', icon: <FiHome size={22} aria-hidden="true" /> },
    { path: '/save', label: 'Save', icon: <FiTrendingUp size={22} aria-hidden="true" /> }
];
const RIGHT = [
    { path: '/spend', label: 'Spend', icon: <FiShoppingBag size={22} aria-hidden="true" /> },
    { path: '/passbook', label: 'Activity', icon: <FiList size={22} aria-hidden="true" /> }
];

const Navbar = () => {
    const { pathname } = useLocation();

    const renderItem = ({ path, label, icon }) => {
        const active = pathname === path;
        return (
            <Link
                key={path}
                to={path}
                className={`sb-nav-item ${active ? 'active' : ''}`}
                aria-current={active ? 'page' : undefined}
            >
                {icon}
                <span>{label}</span>
            </Link>
        );
    };

    const payActive = pathname === '/wallet';

    return (
        <nav className="sb-nav" aria-label="Main navigation">
            {LEFT.map(renderItem)}
            <Link to="/wallet" className={`sb-nav-pay ${payActive ? 'active' : ''}`} aria-current={payActive ? 'page' : undefined}>
                <span className="sb-fab"><FiSend size={24} aria-hidden="true" /></span>
                <span>Pay</span>
            </Link>
            {RIGHT.map(renderItem)}
        </nav>
    );
};

export default Navbar;
