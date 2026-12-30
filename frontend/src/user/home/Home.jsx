import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';

import Description from './Description';
import ImageCarousel from '../menu/ImageCarousel';
import Comments from '../feedback/Comments';
import Contacts from './Contacts';
import { Footer } from '../../components';
import logo from '../../assets/images/cafegray.png';
import HotCupIcon from '../../components/icons/HotCupIcon';
import CommentTextIcon from '../../components/icons/CommentTextIcon';
import DishesIcon from '../../components/icons/DishesIcon';
import { config } from '../../config';


export default function Home({ navLinks = [] }) {
  const navigate = useNavigate();

  return (
    <div className="fixed-bg">
      <div className="home-content">
        <div className="top_menu">
          <div className="homepage-header">
            <Link to="/" aria-label="Головна сторінка">
              <img id="logo" src={logo} alt="Cafe Logo" />
            </Link>

            <nav className="top-nav-menu">
              <Link className="header-butt" to="/menu">
                <HotCupIcon className="logo-menu" />
                <span className="top-menu-label">Меню</span>
              </Link>
              <a className="header-butt" href="#comments">
                <CommentTextIcon className="logo-menu" />
                <span className="top-menu-label">Відгуки</span>
              </a>
            </nav>

          </div>

          <Description description={config?.DESCRIPTION || []} />

        </div>
        <div className="main-block-name"><span className="main-title">Наші страви:</span></div>
        <div className="view-block">
          <div className="carousel-block-wrap">
            <ImageCarousel carouselImages={config?.CAROUSEL_IMAGES || []} />
          </div>
        </div>
        <div className="main-block-name"><span className="main-title">Відгуки наших клієнтів:</span></div>
      </div>

      <Comments />

      <div className="main-block-name"><span className="main-title">Наші контакти:</span></div>

      <Contacts
        contacts={config?.PHONE || ""}
        weekdays={config?.WEEKDAYS || []}
        openingHours={config?.OPENING_HOURS || []}
      />

      <div className="button-wrapper">
        <button className="order-button" onClick={() => navigate('/menu')}>     <DishesIcon className="menu-icon" />
          Меню для замовлення
        </button>
      </div>

      <Footer />
    </div>
  );
}
