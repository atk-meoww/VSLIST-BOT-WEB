import { useState, useEffect } from 'react';

const flowSteps = [
  { 
    step: '01', 
    title: 'Tham gia Discord', 
    desc: 'Tham gia Discord để truy cập hệ thống Test và cộng đồng Minecraft PvP Việt Nam.', 
    icon: '/icon/logo.png' 
  },
  { 
    step: '02', 
    title: 'Xác minh tài khoản', 
    desc: 'Liên kết tài khoản Minecraft của bạn để bắt đầu tham gia hệ thống.', 
    icon: '/icon/discord.svg' 
  },
  { 
    step: '03', 
    title: 'Tham gia Queue', 
    desc: 'Đăng ký test và chờ Tester nhận đơn của bạn trong kênh queue.', 
    icon: '/icon/sword.svg' 
  },
  { 
    step: '04', 
    title: 'Vào Server Test', 
    desc: 'Đăng nhập vào Server khi Tester yêu cầu và chuẩn bị thi đấu.', 
    icon: '/icon/smp.svg' 
  },
  { 
    step: '05', 
    title: 'Thực hiện Test', 
    desc: 'Thi đấu 1v1 với Tester trong Mode đã chọn để đánh giá kỹ năng.', 
    icon: '/icon/axe.svg' 
  },
  { 
    step: '06', 
    title: 'Nhận Tier', 
    desc: 'Kết quả sẽ được đánh giá và cập nhật Tier của bạn lên hệ thống Leaderboard.', 
    icon: '/icon/overall.svg' 
  }
];

export default function TestingFlow() {
  const [activeStep, setActiveStep] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setActiveStep((prev) => (prev + 1) % flowSteps.length);
    }, 4000);
    return () => clearInterval(timer);
  }, []);

  return (
    <section id="testing-flow" className="testing-flow-container" style={{ padding: '80px 20px', maxWidth: '1200px', margin: '0 auto' }}>
      <div className="testing-flow-grid" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '50px', alignItems: 'center' }}>
        
        {/* Left Side: Carousel Card */}
        <div className="flow-carousel-card" style={{ backgroundColor: '#131c26', borderRadius: '24px', padding: '30px', position: 'relative', minHeight: '400px', display: 'flex', flexDirection: 'column', border: '1px solid rgba(255,255,255,0.05)', boxShadow: '0 20px 40px rgba(0,0,0,0.4)' }}>
          
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '30px' }}>
            <div>
              <p style={{ color: '#8892b0', fontSize: '11px', fontWeight: '800', letterSpacing: '2px', margin: '0 0 4px 0', textTransform: 'uppercase' }}>TESTING FLOW</p>
              <h3 style={{ color: 'white', fontSize: '20px', fontWeight: '800', margin: 0 }}>Quy trình Test chi tiết</h3>
            </div>
            <div style={{ backgroundColor: 'rgba(255,255,255,0.05)', color: 'white', padding: '6px 14px', borderRadius: '20px', fontSize: '14px', fontWeight: 'bold' }}>
              {activeStep + 1}/6
            </div>
          </div>

          <div className="step-content" style={{ textAlign: 'center', flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
            <img src={flowSteps[activeStep].icon} alt="" style={{ width: '90px', height: '90px', objectFit: 'contain', marginBottom: '24px', filter: 'drop-shadow(0 0 20px rgba(255, 120, 20, 0.4))' }} />
            <p style={{ color: '#8892b0', fontSize: '12px', fontWeight: 'bold', letterSpacing: '2px', marginBottom: '10px', textTransform: 'uppercase' }}>BƯỚC {flowSteps[activeStep].step}</p>
            <h4 style={{ color: 'white', fontSize: '36px', fontWeight: '900', margin: '0 0 16px 0' }}>{flowSteps[activeStep].title}</h4>
            <p style={{ color: '#aeb9c7', fontSize: '15px', lineHeight: '1.6', maxWidth: '85%' }}>{flowSteps[activeStep].desc}</p>
          </div>

          {/* Progress Bar */}
          <div style={{ display: 'flex', gap: '8px', marginTop: '40px' }}>
            {flowSteps.map((_, idx) => (
              <div 
                key={idx} 
                onClick={() => setActiveStep(idx)}
                style={{
                  flex: 1, 
                  height: '4px', 
                  borderRadius: '2px', 
                  backgroundColor: idx === activeStep ? '#3b82f6' : 'rgba(255,255,255,0.1)',
                  cursor: 'pointer',
                  transition: 'background-color 0.3s'
                }}
              />
            ))}
          </div>

        </div>

        {/* Right Side: Text & Stats */}
        <div className="flow-text-side">
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', backgroundColor: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.05)', padding: '6px 14px', borderRadius: '20px', marginBottom: '24px' }}>
            <div style={{ width: '6px', height: '6px', borderRadius: '50%', backgroundColor: '#4ade80' }}></div>
            <span style={{ color: '#d1d5db', fontSize: '13px', fontWeight: '700' }}>Quy trình Test</span>
          </div>
          
          <h2 style={{ fontSize: '48px', fontWeight: '900', color: 'white', lineHeight: '1.1', marginBottom: '24px', letterSpacing: '-1px' }}>
            Từ Discord đến <span style={{ background: 'linear-gradient(to right, #64cdfd, #3b82f6)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>Tier</span><br/>
            <span style={{ background: 'linear-gradient(to right, #64cdfd, #3b82f6)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>chính thức</span>
          </h2>
          
          <p style={{ color: '#aeb9c7', fontSize: '17px', lineHeight: '1.7', marginBottom: '40px', maxWidth: '95%' }}>
            Flow được chia thành từng bước rõ ràng để người chơi dễ theo dõi: vào Discord, xác minh tài khoản, tham gia queue, hoàn thành bài Test và nhận Tier.
          </p>

          <div style={{ display: 'flex', gap: '16px' }}>
            <div style={{ backgroundColor: '#131c26', borderRadius: '16px', padding: '24px 20px', flex: 1, border: '1px solid rgba(255,255,255,0.05)' }}>
              <div style={{ color: 'white', fontSize: '28px', fontWeight: '900', marginBottom: '6px' }}>6</div>
              <div style={{ color: '#8892b0', fontSize: '11px', fontWeight: '800', letterSpacing: '1px' }}>BƯỚC CHÍNH</div>
            </div>
            <div style={{ backgroundColor: '#131c26', borderRadius: '16px', padding: '24px 20px', flex: 1, border: '1px solid rgba(255,255,255,0.05)' }}>
              <div style={{ color: 'white', fontSize: '28px', fontWeight: '900', marginBottom: '6px' }}>1v1</div>
              <div style={{ color: '#8892b0', fontSize: '11px', fontWeight: '800', letterSpacing: '1px' }}>THỂ LOẠI</div>
            </div>
            <div style={{ backgroundColor: '#131c26', borderRadius: '16px', padding: '24px 20px', flex: 1, border: '1px solid rgba(255,255,255,0.05)' }}>
              <div style={{ color: 'white', fontSize: '28px', fontWeight: '900', marginBottom: '6px' }}>LT5 - LT3</div>
              <div style={{ color: '#8892b0', fontSize: '11px', fontWeight: '800', letterSpacing: '1px' }}>TIER NHẬN ĐƯỢC</div>
            </div>
          </div>
        </div>

      </div>

      <style>{`
        @media (max-width: 900px) {
          .testing-flow-grid {
            grid-template-columns: 1fr !important;
          }
          .flow-carousel-card {
            order: 2;
          }
          .flow-text-side {
            order: 1;
            text-align: center;
          }
          .flow-text-side p {
            margin: 0 auto 30px auto;
          }
        }
      `}</style>
    </section>
  );
}
