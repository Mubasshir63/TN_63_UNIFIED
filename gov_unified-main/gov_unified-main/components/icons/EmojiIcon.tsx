import React from 'react';
import * as I from './NavIcons';

// Maps the emoji used in data files to the custom icon set so no stock emoji shows in the UI.
const MAP: Record<string, React.FC<any>> = {
  '🏛️': I.GovtPortalsIcon, '🎀': I.HeartIcon, '📚': I.DocumentTextIcon, '🎓': I.CertificateIcon, '🏥': I.HospitalIcon,
  '🌾': I.AppleIcon, '📊': I.ChartBarIcon, '📝': I.DocumentTextIcon, '⚡': I.NewConnectionIcon, '🚌': I.PublicTransportIcon,
  '🏭': I.BuildingOfficeIcon, '🏙️': I.BuildingOfficeIcon, '💻': I.DataFlowIcon, '🌲': I.LocalEventsIcon, '🏡': I.HomeIcon,
  '🏗️': I.WrenchIcon, '🐄': I.HeartPlusIcon, '📈': I.ChartBarIcon, '⚖️': I.ScaleIcon, '📜': I.CertificateIcon,
  '📋': I.ClipboardCheckIcon, '🏠': I.HomeIcon, '🪪': I.FingerPrintIcon, '💰': I.PayBillsIcon, '💵': I.PayBillsIcon,
  '💳': I.PayBillsIcon, '🏢': I.BuildingOfficeIcon, '🛡️': I.ShieldCheckIcon, '💡': I.StreetlightIcon, '🩺': I.StethoscopeIcon,
  '🧓': I.UsersIcon, '🤝': I.UserGroupIcon, '🚨': I.SOSIcon, '🚰': I.WaterLeakIcon, '💧': I.WaterLeakIcon, '🌊': I.WaterLeakIcon,
  '🚍': I.PublicTransportIcon, '🚘': I.TransportIcon, '🛵': I.TransportIcon, '🚚': I.TransportIcon, '🛣️': I.PotholeIcon,
  '♿': I.UserCircleIcon, '📰': I.MegaphoneIcon, '🔍': I.SearchIcon, '🔒': I.LockClosedIcon, '🔗': I.DataFlowIcon,
  '🗂️': I.DocumentTextIcon, '🏫': I.CertificateIcon, '🏆': I.CertificateIcon, '🏅': I.CertificateIcon, '🥇': I.CertificateIcon,
  '🎫': I.CertificateIcon, '🎯': I.MyLocationIcon, '👷': I.WrenchIcon, '💼': I.BuildingOfficeIcon, '⚙️': I.SettingsIcon,
  '🌱': I.LocalEventsIcon, '☀️': I.NewConnectionIcon, '🔌': I.NewConnectionIcon, '🐟': I.WaterLeakIcon, '🥛': I.BottleIcon,
  '🍲': I.AppleIcon, '🛕': I.GovtPortalsIcon, '🕉️': I.GovtPortalsIcon, '🏹': I.MyLocationIcon, '🧵': I.SchemeIcon,
  '🛍️': I.SchemeIcon, '🛒': I.SchemeIcon, '🏪': I.BuildingOfficeIcon, '🏨': I.BuildingOfficeIcon, '🏷️': I.SchemeIcon,
  '📦': I.TransportIcon, '📐': I.WrenchIcon, '🚀': I.AiAssistantIcon, '🌐': I.LanguageIcon, '✏️': I.DocumentTextIcon,
  '✍️': I.DocumentTextIcon, '👟': I.TransportIcon, '👨‍🎓': I.CertificateIcon, '👨‍🌾': I.AppleIcon, '💍': I.HeartIcon,
};

export const EmojiIcon: React.FC<{ emoji: string; className?: string }> = ({ emoji, className = 'w-6 h-6' }) => {
  const C = MAP[emoji];
  return C ? <C className={className} /> : <span>{emoji}</span>;
};
