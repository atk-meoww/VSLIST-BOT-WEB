import { useParams, useNavigate } from 'react-router-dom';
import PlayerPopup from '../components/PlayerPopup';

export default function Player() {
  const { username } = useParams();
  const navigate = useNavigate();

  return (
    <div className="player-page">
      <PlayerPopup 
        username={username} 
        isOpen={true} 
        onClose={() => navigate('/rankings/overall')} 
      />
    </div>
  );
}
