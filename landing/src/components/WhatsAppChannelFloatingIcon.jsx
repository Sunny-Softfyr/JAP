import React from "react";
import { FaWhatsapp } from "react-icons/fa";
import { useLandingConfig } from "../context/LandingConfigContext";

const WhatsAppChannelFloatingIcon = () => {
  const { landingConfig, loadingConfig } = useLandingConfig();
  
  const whatsappChannel = landingConfig?.whatsappChannel;

  if (loadingConfig || !whatsappChannel) return null;

  const [isHovered, setIsHovered] = React.useState(false);

  return (
    <>
      <style>{`
        .wa-channel-float-wrap {
          position: fixed;
          right: 0px;
          bottom: 88px;
          top: auto;
          transform: none;
          z-index: 999;
          display: flex;
          flex-direction: column;
          align-items: flex-end;
          cursor: pointer;
        }
        .wa-channel-float-btn {
          width: 48px;
          height: 48px;
          background-color: #25D366;
          border-top-left-radius: 14px;
          border-bottom-left-radius: 14px;
          display: flex;
          align-items: center;
          justify-content: center;
          position: relative;
          overflow: hidden;
          box-shadow: 0 8px 22px -4px rgba(37, 211, 102, 0.45);
          transition: all 0.25s cubic-bezier(0.4, 0, 0.2, 1);
        }
        .wa-channel-float-btn:hover {
          width: 56px;
        }
        @media (max-width: 767px) {
          .wa-channel-float-wrap {
            top: auto !important;
            bottom: calc(66px + env(safe-area-inset-bottom, 0px)) !important;
            right: 12px !important;
            transform: none !important;
          }
          .wa-channel-float-btn {
            width: 42px !important;
            height: 42px !important;
            border-radius: 50% !important;
            box-shadow: 0 4px 12px rgba(37, 211, 102, 0.38) !important;
          }
          .wa-channel-float-btn svg {
            width: 22px !important;
            height: 22px !important;
          }
        }
      `}</style>
      <div
        className="wa-channel-float-wrap"
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        onClick={() => window.open(whatsappChannel, "_blank")}
        title="Join WhatsApp Channel"
      >
        {/* Tooltip on Top */}
        <div
          style={{
            position: 'absolute',
            right: '8px',
            bottom: '100%',
            marginBottom: '10px',
            padding: '6px 12px',
            backgroundColor: 'white',
            color: '#25D366',
            border: '1px solid rgba(37, 211, 102, 0.2)',
            borderRadius: '8px',
            fontWeight: '900',
            fontSize: '11px',
            fontFamily: "system-ui, -apple-system, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif",
            textTransform: 'uppercase',
            letterSpacing: '1px',
            whiteSpace: 'nowrap',
            opacity: isHovered ? 1 : 0,
            visibility: isHovered ? 'visible' : 'hidden',
            transform: `translateY(${isHovered ? '0px' : '8px'})`,
            transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            boxShadow: '0 4px 20px rgba(0,0,0,0.1)'
          }}
        >
          Join Channel
          <div style={{
            position: 'absolute',
            top: '100%',
            right: '16px',
            width: '0',
            height: '0',
            borderLeft: '6px solid transparent',
            borderRight: '6px solid transparent',
            borderTop: '6px solid white',
            filter: 'drop-shadow(0 2px 2px rgba(0,0,0,0.1))'
          }}></div>
        </div>

        {/* Main Icon Button */}
        <div className="wa-channel-float-btn">
          <FaWhatsapp
            size={28}
            color="white"
            style={{
              position: 'relative',
              zIndex: 10,
              transform: `scale(${isHovered ? 1.08 : 1})`,
              transition: 'transform 0.3s ease'
            }}
          />

          {/* Notification Ping Badge */}
          <span style={{ position: 'absolute', top: '6px', right: '6px', display: 'flex', width: '10px', height: '10px', zIndex: 20 }}>
            <span className="animate-ping" style={{ position: 'absolute', width: '100%', height: '100%', borderRadius: '50%', backgroundColor: '#f87171', opacity: 0.75 }}></span>
            <span style={{ position: 'relative', width: '10px', height: '10px', borderRadius: '50%', backgroundColor: '#ef4444', border: '1px solid #25D366' }}></span>
          </span>
        </div>
      </div>
    </>
  );
};

export default WhatsAppChannelFloatingIcon;
