import { Header, Footer } from '../../components';
import CommentForm from './CommentForm';
import HomeIcon from '../../components/icons/HomeIcon';
import DishesIcon from '../../components/icons/DishesIcon';


export default function FeedbackPage() {
  const navLinks = [
    { to: "/", icon: HomeIcon, name: 'Головна' },
    { to: "/menu", icon: DishesIcon, name: 'Меню' },
  ];

  return (
    <>
      <Header navLinks={navLinks}/>
      <div className="content">
        <CommentForm />
      </div>
      <Footer />
    </>
  );
}