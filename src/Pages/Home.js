import React from 'react';
import Tesseract from '../Components/Tesseract';
import { useNavigate } from 'react-router-dom';

const Home = () => {
  const navigate = useNavigate();
  return (
  <div>
    <div className="page-heading">
      <h1 className="variable-glow">Welcome to the Verse of the Sun</h1>
      <p className="page-subtitle">A universe by Richard Williams III</p>
    </div>
    <div>
      <div className="home-intro">
        <p>
        The Verse of the Sun is a science fiction collection that envisions a near future where humanity has reached the edge of the solar system and its population has exploded. 
        The inhabitants of the Solar Empire lead fulfilling and liberated lives, surrounded by the awe-inspiring and chaotic wonders of cutting-edge technologies that seemingly make the impossible commonplace. 
        This transformative technology, both creative and destructive, shapes the solar system around them, capable of altering the lives of billions in an instant.
        The Verse of the Sun encompasses both literal events and symbolic representations of the universe. 
        Through its content, I aim to portray the stories, culture, and daily lives of the people inhabiting this cosmic realm.
        Please enjoy the Stories and Games, and I hope you’ll check in periodically. I will be updating this project regularly.
        </p>
      </div>
      <div className="home-cards">
      
      <div className='homeDetail' role="link" tabIndex={0} onClick={() => navigate('/stories')} onKeyDown={(e) => e.key === 'Enter' && navigate('/stories')}>
        <h2>Stories</h2>
        <p>
          Explore a collection of short stories that delve into the lives of individuals, groups, and events that unfold within the verse. Through these narratives, I hope to unravel the mysteries, achievements, and tragedies that have shaped the time period.
        </p>
      </div>
      <div className="home-divider" aria-hidden="true">
        <Tesseract size={48} resolution={24} className="home-divider-logo" />
        <div className="home-divider-line" />
        <Tesseract size={48} resolution={24} className="home-divider-logo" reverse />
      </div>
      
      <div className='homeDetail' role="link" tabIndex={0} onClick={() => navigate('/games')} onKeyDown={(e) => e.key === 'Enter' && navigate('/games')}>
        <h2>Games</h2>
        <p>
          Step into the verse through interactive adventures. These games will bring the dark and thrilling universe to life through gameplay, and they are currently in development.
        </p>
      </div>
      
      </div>
      <div className="home-support">
        <h2>Support</h2>
        <p>
          If you wish to support the project, just buy the games when they come out. Thank you!
        </p>
      </div>
    </div>
    
  </div>
  );
};

export default Home; 