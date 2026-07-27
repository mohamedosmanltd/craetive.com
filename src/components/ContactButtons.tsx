import { MessageCircle, Phone } from 'lucide-react';
import { useLanguage } from '../LanguageContext';

interface ContactButtonsProps {
  whatsappNumber?: string;
  phoneNumber?: string;
  variant?: 'default' | 'minimal';
}

export const ContactButtons = ({
  whatsappNumber = '',
  phoneNumber = '',
  variant = 'default'
}: ContactButtonsProps) => {
  const { language } = useLanguage();

  const handleWhatsApp = () => {
    if (whatsappNumber) {
      const message = language === 'en' ? 'Hello, I am interested in this property' : 'مرحبا، أنا مهتم بهذه الخاصية';
      const encodedMessage = encodeURIComponent(message);
      const cleanNumber = whatsappNumber.replace(/\D/g, '');
      window.open(`https://wa.me/${cleanNumber}?text=${encodedMessage}`, '_blank');
    }
  };

  const handleCall = () => {
    if (phoneNumber) {
      window.location.href = `tel:${phoneNumber}`;
    }
  };

  if (variant === 'minimal') {
    return (
      <div className="flex gap-2">
        {whatsappNumber && (
          <button
            onClick={handleWhatsApp}
            className="flex-1 flex items-center justify-center gap-2 bg-green-500 hover:bg-green-600 text-white py-2 px-3 rounded-lg transition-colors text-sm font-medium"
            title={language === 'en' ? 'WhatsApp' : 'واتس اب'}
          >
            <MessageCircle size={18} />
            <span className="hidden sm:inline">
              {language === 'en' ? 'WhatsApp' : 'واتس اب'}
            </span>
          </button>
        )}
        {phoneNumber && (
          <button
            onClick={handleCall}
            className="flex-1 flex items-center justify-center gap-2 bg-blue-500 hover:bg-blue-600 text-white py-2 px-3 rounded-lg transition-colors text-sm font-medium"
            title={language === 'en' ? 'Call' : 'اتصل'}
          >
            <Phone size={18} />
            <span className="hidden sm:inline">
              {language === 'en' ? 'Call' : 'اتصل'}
            </span>
          </button>
        )}
      </div>
    );
  }

  return (
    <div className="flex gap-3 w-full">
      {whatsappNumber && (
        <button
          onClick={handleWhatsApp}
          className="flex-1 flex items-center justify-center gap-2 bg-gradient-to-r from-green-400 to-green-500 hover:from-green-500 hover:to-green-600 text-white py-3 px-4 rounded-xl font-semibold transition-all duration-300 transform hover:scale-105 shadow-lg hover:shadow-xl"
        >
          <MessageCircle size={20} />
          {language === 'en' ? 'WhatsApp' : 'واتس اب'}
        </button>
      )}
      {phoneNumber && (
        <button
          onClick={handleCall}
          className="flex-1 flex items-center justify-center gap-2 bg-gradient-to-r from-blue-400 to-blue-500 hover:from-blue-500 hover:to-blue-600 text-white py-3 px-4 rounded-xl font-semibold transition-all duration-300 transform hover:scale-105 shadow-lg hover:shadow-xl"
        >
          <Phone size={20} />
          {language === 'en' ? 'Call' : 'اتصل'}
        </button>
      )}
    </div>
  );
};
