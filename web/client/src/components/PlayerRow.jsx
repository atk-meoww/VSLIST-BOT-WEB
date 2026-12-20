import { getTitle, getRankBg } from '../utils/titles';
import TierIcon from './TierIcon';

const MODES = ['vanilla', 'uhc', 'pot', 'nethot', 'smp', 'sword', 'axe', 'mace'];

export default function PlayerRow({ player, rank, onClick }) {
  const title = getTitle(player.overallScore || 0, rank);
  const rankClass = rank <= 3 ? `top-${rank}` : 'other-rank';
  const rankBg = getRankBg(rank);

  return (
    <div className={`player-row-v5 ${rankClass}`} onClick={() => onClick(player.username)}>
      <div className="rank-bg-v5" style={{ backgroundImage: `url(${rankBg})` }}></div>
      <div className="player-col-v5">
        <div className="rank-number-v5">{rank}.</div>
        <div 
          className="player-skin-v5" 
          style={{ 
            backgroundImage: `url(https://render.crafty.gg/3d/bust/${player.username})`,
            backgroundSize: 'contain',
            backgroundRepeat: 'no-repeat',
            backgroundPosition: 'center'
          }}
        >
          {player.hasDiscordDeco && player.discordDecoAsset && (
            <img src={`https://cdn.discordapp.com/avatar-decoration-presets/${player.discordDecoAsset}.png`} alt="Deco" style={{ position: 'absolute', top: '-20%', left: '-20%', width: '140%', height: '140%', pointerEvents: 'none', borderRadius: '0', objectFit: 'contain', zIndex: 10 }} />
          )}
        </div>
        <div className="player-info-v5">
          <div className="player-name-v5" style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            {player.username}
            {player.hasDiscordDeco && (
              <img src="/icon/discord.svg" alt="Discord Linked" title="Tài khoản đã liên kết Discord" style={{ width: '16px', height: '16px' }} />
            )}
          </div>
          <div className="player-title-v5">
            <img src={title.icon} alt={title.name} width={22} />
            <span className="title-text-v5">{title.name}</span>
            <span className="points-v5">({player.overallScore || 0} points)</span>
          </div>
        </div>
      </div>
      <div className="right-box-v5">
        <div className="region-col-v5">
          <div className="region-badge-v5 region-as">AS</div>
        </div>
        <div className="tiers-col-v5">
          {MODES.map(mode => {
            const dataMode = mode === 'nethot' ? 'nethop' : mode;
            return player.tiers && player.tiers[dataMode] ? 
              <TierIcon key={mode} mode={mode} tier={player.tiers[dataMode]} /> : 
              <div key={mode} className="tier-icon-empty" style={{ opacity: 0.1 }}>
                <TierIcon mode={mode} tier="-" />
              </div>
          })}
        </div>
      </div>
    </div>
  );
}
