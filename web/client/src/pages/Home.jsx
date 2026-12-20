import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import axios from 'axios';
import TestingFlow from '../components/TestingFlow';
import TierJourney from '../components/TierJourney';
import LiveLeaderboardCard from '../components/LiveLeaderboardCard';
import Stats from '../components/Stats';

const faqs = [
  {
    q: 'VSList hoạt động như thế nào?',
    a: 'VSList sử dụng hệ thống Test Tier dành cho Minecraft PvP. Người chơi tham gia Queue, được Tester đánh giá trực tiếp và nhận Tier dựa trên kỹ năng thực tế trong từng Mode.'
  },
  {
    q: 'Tier trên VSList gồm những gì?',
    a: 'Hệ thống Tier được chia từ thấp nhất đến cao nhất: LT5 → HT5 → LT4 → HT4 → LT3 → HT3 → LT2 → HT2 → LT1 → HT1. Mỗi Mode có Tier và Leaderboard riêng biệt.'
  },
  {
    q: 'High Test / High Evaluation là gì?',
    a: 'High Evaluation là hệ thống đánh giá dành cho các người chơi cấp cao từ HT3 trở lên. Thay vì chỉ đấu với một Tester, người chơi sẽ phải thi đấu với nhiều đối thủ có kỹ năng tương đương hoặc cao hơn để chứng minh trình độ.'
  },
  {
    q: 'Làm sao để đủ điều kiện vào High Evaluation?',
    a: 'Bạn phải vượt qua Normal Evaluation, đánh bại Tester và đạt tối thiểu HT3 (hoặc LT3 tùy mode). Sau đó hệ thống mới cho phép mở ticket High Evaluation.'
  },
  {
    q: 'High Evaluation khác gì với Test thường?',
    a: 'Normal Evaluation chỉ là bài Test trực tiếp với Tester để đánh giá kỹ năng cơ bản và mid-Tier. High Evaluation dành cho Top Player, có nhiều trận đấu hơn, nhiều đối thủ hơn và được Staff tổng hợp kết quả cuối cùng.'
  },
  {
    q: 'Leaderboard hoạt động như thế nào?',
    a: 'Leaderboard xếp hạng dựa trên tổng điểm mà người chơi đạt được từ các Tier ở các Mode khác nhau. Điểm số sẽ được cập nhật tự động sau mỗi bài Test.'
  },
  {
    q: 'Point trên VSList được tính ra sao?',
    a: 'Point được tính từ Tier cao nhất hoặc Tier hiện tại của từng Mode. Tier càng cao thì số điểm càng lớn. Tổng Point dùng để xếp hạng global leaderboard trên toàn hệ thống.'
  },
  {
    q: 'Nếu Fail Test thì có bị tụt Tier không?',
    a: 'Không, hệ thống không áp dụng cơ chế trừ điểm hoặc tụt Tier khi Fail Test. Bạn vẫn sẽ giữ nguyên Tier hiện tại của mình và có thể đăng ký Test lại sau khi hết thời gian Cooldown.'
  },
  {
    q: 'Cooldown Test là gì?',
    a: 'Cooldown Test là khoảng thời gian chờ bắt buộc giữa 2 lần Test của cùng một Mode. Thời gian này giúp giảm tải cho các Tester và tránh spam hệ thống. Bạn có thể kiểm tra thời gian Cooldown còn lại trong Discord.'
  },
  {
    q: 'Tester trên VSList là ai?',
    a: 'Tester là những người chơi có kỹ năng PvP xuất sắc, được ban quản trị VSList tuyển chọn và đánh giá kỹ lưỡng để đảm bảo tính công bằng và chính xác khi chấm Tier cho các thành viên.'
  },
  {
    q: 'Có thể bỏ qua nhiều Tier cùng lúc không?',
    a: 'Được. Nếu kỹ năng của bạn thực sự vượt trội, Tester có thể đánh giá và xét duyệt cho bạn nhảy nhiều Tier cùng một lúc (ví dụ từ LT5 lên thẳng HT3) mà không cần phải đánh qua từng Tier một.'
  },
  {
    q: 'Tier có bị reset không?',
    a: 'Tier sẽ được reset theo từng Mùa giải (Season). Mỗi khi bắt đầu Season mới, tất cả người chơi sẽ phải thi đấu lại để phân hạng nhằm tạo cơ hội cạnh tranh công bằng và sân chơi mới mẻ cho mọi người.'
  }
];

export default function Home() {
  const [topPlayers, setTopPlayers] = useState([]);
  const [allPlayers, setAllPlayers] = useState([]);
  const [openFaq, setOpenFaq] = useState(null);

  useEffect(() => {
    axios.get('/api/players').then(res => {
      if (res.data.success && res.data.players) {
        setAllPlayers(res.data.players);
        setTopPlayers(res.data.players.slice(0, 3));
      }
    }).catch(console.error);
  }, []);

  return (
    <div className="home">
      <section className="v-hero">
        <div className="container v-hero-grid">
          <motion.div className="v-hero-left" initial={{ opacity: 0, x: -50 }} animate={{ opacity: 1, x: 0 }}>
            <div className="v-badge"><span className="v-badge-dot"></span> Cộng Đồng Minecraft PvP Việt Nam</div>
            <h1 className="v-hero-title">Bảng Xếp Hạng<br/><span className="v-hero-title-accent">PvP Việt Nam</span></h1>
            <p className="v-hero-desc">Hệ thống xếp hạng uy tín dành cho cộng đồng Minecraft PvP.</p>
            <div className="hero-buttons v-hero-buttons">
              <Link to="/rankings/overall" className="hero-btn hero-btn-primary glow-on-hover">
                <img src="/icon/overall.svg" alt="" style={{width: '20px', height: '20px'}} />
                <span>Bảng Xếp Hạng</span>
              </Link>
              <a href="https://discord.gg/jyJPtt6r3n" target="_blank" rel="noreferrer" className="hero-btn hero-btn-discord">
                <img src="/icon/discord.svg" alt="" style={{width: '20px', height: '20px'}} />
                <span>Tham gia ngay!</span>
              </a>
            </div>
            <TierJourney />
          </motion.div>
          <motion.div className="v-hero-right" initial={{ opacity: 0, x: 50 }} animate={{ opacity: 1, x: 0 }}>
            <LiveLeaderboardCard topPlayers={topPlayers} />
          </motion.div>
        </div>
      </section>
      
      <TestingFlow />
      
      <Stats players={allPlayers} />
      
      <section className="faq-section" id="faq" style={{ padding: '80px 20px', maxWidth: '1000px', margin: '0 auto', textAlign: 'center' }}>
        <div style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', backgroundColor: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.05)', padding: '6px 16px', borderRadius: '20px', marginBottom: '24px' }}>
          <div style={{ width: '6px', height: '6px', borderRadius: '50%', backgroundColor: '#4ade80' }}></div>
          <span style={{ color: '#d1d5db', fontSize: '13px', fontWeight: '700' }}>Câu hỏi Thường Gặp</span>
        </div>
        
        <h2 style={{ fontSize: '48px', fontWeight: '900', color: 'white', lineHeight: '1.2', marginBottom: '24px', letterSpacing: '-1px' }}>
          Những điều cần biết về <br/>
          <span style={{ background: 'linear-gradient(to right, #3b82f6, #60a5fa)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>VSList</span>
        </h2>
        
        <p style={{ color: '#aeb9c7', fontSize: '16px', lineHeight: '1.6', marginBottom: '40px', maxWidth: '700px', margin: '0 auto 40px auto' }}>
          Tổng hợp các câu hỏi quan trọng trước khi bạn tham gia Test Tier tại VSList.<br/>
          Nếu vẫn còn thắc mắc, bạn có thể tạo Ticket trong Discord để được hỗ trợ nhanh hơn.
        </p>
        <div className="faq-list" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {faqs.map((faq, idx) => (
            <div key={idx} style={{ 
              backgroundColor: '#151e28', 
              borderRadius: '16px', 
              overflow: 'hidden',
              border: openFaq === idx ? '1px solid rgba(255,255,255,0.1)' : '1px solid transparent',
              transition: 'all 0.3s ease'
            }}>
              <button 
                onClick={() => setOpenFaq(openFaq === idx ? null : idx)}
                style={{ 
                  width: '100%', 
                  padding: '24px', 
                  display: 'flex', 
                  alignItems: 'center', 
                  justifyContent: 'space-between', 
                  background: 'none', 
                  border: 'none', 
                  cursor: 'pointer',
                  textAlign: 'left'
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ color: 'white', minWidth: '24px' }}>
                    <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"></path>
                    <path d="M9 12h.01"></path>
                    <path d="M12 12h.01"></path>
                    <path d="M15 12h.01"></path>
                  </svg>
                  <span style={{ fontSize: '18px', fontWeight: 'bold', color: 'white' }}>{faq.q}</span>
                </div>
                <div style={{ 
                  backgroundColor: 'rgba(255,255,255,0.05)', 
                  borderRadius: '50%', 
                  width: '32px', 
                  height: '32px', 
                  display: 'flex', 
                  alignItems: 'center', 
                  justifyContent: 'center',
                  transition: 'transform 0.3s ease',
                  transform: openFaq === idx ? 'rotate(180deg)' : 'rotate(0deg)'
                }}>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ color: '#8892b0' }}>
                    <polyline points="6 9 12 15 18 9"></polyline>
                  </svg>
                </div>
              </button>
              
              <div style={{ 
                maxHeight: openFaq === idx ? '500px' : '0',
                opacity: openFaq === idx ? 1 : 0,
                overflow: 'hidden',
                transition: 'all 0.4s ease-in-out'
              }}>
                <div style={{ padding: '0 24px 24px 64px', color: '#aeb9c7', fontSize: '16px', lineHeight: '1.6' }}>
                  <p style={{ margin: 0 }}>{faq.a}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
