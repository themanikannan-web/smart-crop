import React, { useState } from 'react';
import { Layout } from './components/Layout';
import { Button } from './components/Button';
import { MapPicker } from './components/MapPicker';
import { SoilType, SeasonType, UserPreferences, AppScreen, CropSuggestion, Language } from './types';
import { getCropSuggestions } from './services/geminiService';

// Icons
const LeafIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-6 h-6"><path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z"/><path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12"/></svg>
);
const MapPinIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/></svg>
);
const MapIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5"><polygon points="3 6 9 3 15 6 21 3 21 18 15 21 9 18 3 21"/><line x1="9" x2="9" y1="3" y2="18"/><line x1="15" x2="15" y1="6" y2="21"/></svg>
);
const ThermometerIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5"><path d="M14 4v10.54a4 4 0 1 1-4 0V4a2 2 0 0 1 4 0Z"/></svg>
);
const DropletIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5"><path d="M12 22a7 7 0 0 0 7-7c0-2-1-3.9-3-5.5s-3.5-4-4-6.5c-.5 2.5-2 4.9-4 6.5C6 11.1 5 13 5 15a7 7 0 0 0 7 7z"/></svg>
);

// Translations
const translations = {
  en: {
    appTitle: "Smart Crop",
    tagline: "Grow better with AI",
    nameLabel: "Your Name",
    emailLabel: "Email Address",
    passwordLabel: "Password",
    getStarted: "Get Started",
    hello: "Hello",
    subtitle: "Let's find the best crops for you.",
    locationLabel: "Location",
    locationPlaceholder: "Village, City, District...",
    chooseMap: "Select on Map",
    soilLabel: "Soil Type",
    seasonLabel: "Season",
    findButton: "Find Best Crops",
    analyzing: "Analyzing Environment...",
    suggestionsTitle: "Suggestions",
    bestSuited: "Best suited for",
    yourArea: "Your Area",
    whyPerfect: "Why it's perfect",
    proTip: "Pro Tip",
    checkAnother: "Check Another Condition",
    errorLocation: "Please enter or select your location.",
    errorGeo: "Couldn't detect location. Please check browser permissions.",
    errorGen: "Something went wrong while asking the AI. Please try again.",
  },
  ta: {
    appTitle: "ஸ்மார்ட் கிராப்",
    tagline: "செயற்கை நுண்ணறிவுடன் சிறப்பாக வளருங்கள்",
    nameLabel: "உங்கள் பெயர்",
    emailLabel: "மின்னஞ்சல் முகவரி",
    passwordLabel: "கடவுச்சொல்",
    getStarted: "தொடங்கவும்",
    hello: "வணக்கம்",
    subtitle: "உங்களுக்கான சிறந்த பயிர்களைக் கண்டறிவோம்.",
    locationLabel: "இடம்",
    locationPlaceholder: "கிராமம், நகரம், மாவட்டம்...",
    chooseMap: "வரைபடத்தில் தேர்வு",
    soilLabel: "மண் வகை",
    seasonLabel: "பருவம்",
    findButton: "சிறந்த பயிர்களைக் கண்டறிக",
    analyzing: "சூழலை ஆய்வு செய்கிறது...",
    suggestionsTitle: "பரிந்துரைகள்",
    bestSuited: "இதற்கு ஏற்றது",
    yourArea: "உங்கள் பகுதி",
    whyPerfect: "ஏன் இது சிறந்தது",
    proTip: "உதவிக்குறிப்பு",
    checkAnother: "மீண்டும் தேடவும்",
    errorLocation: "தயவுசெய்து உங்கள் இருப்பிடத்தை உள்ளிடவும்.",
    errorGeo: "இருப்பிடத்தைக் கண்டறிய முடியவில்லை. அனுமதியை சரிபார்க்கவும்.",
    errorGen: "தவறு ஏற்பட்டது. தயவுசெய்து மீண்டும் முயற்சிக்கவும்.",
  }
};

const soilLabels: Record<SoilType, { en: string; ta: string }> = {
  [SoilType.ALLUVIAL]: { en: 'Alluvial Soil', ta: 'வண்டல் மண்' },
  [SoilType.BLACK]: { en: 'Black Soil', ta: 'கரிசல் மண்' },
  [SoilType.RED]: { en: 'Red Soil', ta: 'செம்மண்' },
  [SoilType.LATERITE]: { en: 'Laterite Soil', ta: 'சரளை மண்' },
  [SoilType.DESERT]: { en: 'Desert Soil', ta: 'பாலைவன மண்' },
  [SoilType.MOUNTAIN_FOREST]: { en: 'Mountain/Forest Soil', ta: 'மலை / காட்டு மண்' },
  [SoilType.PEATY_ORGANIC]: { en: 'Peaty/Organic Soil', ta: 'கரிம மண்' },
  [SoilType.TUNDRA]: { en: 'Tundra Soil', ta: 'துருவ மண்' },
  [SoilType.PRAIRIE_CHERNOZEM]: { en: 'Prairie/Chernozem Soil', ta: 'புல்வெளி மண்' },
  [SoilType.VOLCANIC]: { en: 'Volcanic Soil', ta: 'எரிமலை மண்' },
  [SoilType.SALINE_ALKALINE]: { en: 'Saline/Alkaline Soil', ta: 'உவர் / கார மண்' },
  [SoilType.PODZOL]: { en: 'Podzol Soil', ta: 'சாம்பல் மண்' },
};

const seasonLabels: Record<SeasonType, { en: string; ta: string }> = {
  [SeasonType.SPRING]: { en: 'Spring', ta: 'வசந்த காலம்' },
  [SeasonType.SUMMER]: { en: 'Summer', ta: 'கோடை காலம்' },
  [SeasonType.AUTUMN]: { en: 'Autumn', ta: 'இலையுதிர் காலம்' },
  [SeasonType.WINTER]: { en: 'Winter', ta: 'குளிர் காலம்' },
  [SeasonType.RAINY]: { en: 'Rainy Season', ta: 'மழைக்காலம்' },
  [SeasonType.DRY]: { en: 'Dry Season', ta: 'வறண்ட காலம்' },
  [SeasonType.MONSOON]: { en: 'Monsoon', ta: 'பருவமழை காலம்' },
};

const App: React.FC = () => {
  const [screen, setScreen] = useState<AppScreen>('LOGIN');
  const [loading, setLoading] = useState(false);
  const [showMap, setShowMap] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  const [preferences, setPreferences] = useState<UserPreferences>({
    name: '',
    location: '',
    soil: SoilType.ALLUVIAL,
    season: SeasonType.SPRING,
    language: 'en'
  });

  const [suggestions, setSuggestions] = useState<CropSuggestion[]>([]);

  // Helpers
  const t = translations[preferences.language];

  // --- Handlers ---

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (preferences.name.trim()) {
      setScreen('SELECTION');
    }
  };

  const handleMapConfirm = (lat: number, lng: number, address: string) => {
      setPreferences(prev => ({
          ...prev,
          latitude: lat,
          longitude: lng,
          location: address
      }));
      setShowMap(false);
  };

  const handleGenerate = async () => {
    if (!preferences.location) {
      setError(t.errorLocation);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const data = await getCropSuggestions(
        preferences.soil, 
        preferences.season, 
        preferences.location,
        preferences.language
      );
      setSuggestions(data);
      setScreen('RESULTS');
    } catch (err) {
      setError(t.errorGen);
    } finally {
      setLoading(false);
    }
  };

  const handleRestart = () => {
    setScreen('SELECTION');
    setSuggestions([]);
  };

  const toggleLanguage = (lang: Language) => {
    setPreferences(prev => ({ ...prev, language: lang }));
  };

  // --- Views ---

  const renderLogin = () => (
    <div className="h-full flex flex-col animate-in fade-in zoom-in duration-300 relative">
      <div className="absolute top-4 right-4 z-20 bg-white/30 backdrop-blur-md p-1 rounded-lg flex border border-white/20">
        <button 
          onClick={() => toggleLanguage('en')}
          className={`px-3 py-1.5 rounded-md text-sm font-semibold transition-all ${preferences.language === 'en' ? 'bg-white text-brand-700 shadow-sm' : 'text-white hover:bg-white/10'}`}
        >
          English
        </button>
        <button 
          onClick={() => toggleLanguage('ta')}
          className={`px-3 py-1.5 rounded-md text-sm font-semibold transition-all ${preferences.language === 'ta' ? 'bg-white text-brand-700 shadow-sm' : 'text-white hover:bg-white/10'}`}
        >
          தமிழ்
        </button>
      </div>

      <div className="relative h-64 w-full shrink-0 group">
        <img 
          src="https://images.unsplash.com/photo-1466692476868-aef1dfb1e735?q=80&w=1000&auto=format&fit=crop" 
          alt="Hands holding plant" 
          className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-white via-white/20 to-transparent"></div>
        <div className="absolute bottom-0 left-0 w-full p-8 text-center">
            <h1 className="text-4xl font-bold text-brand-900 mb-1 drop-shadow-sm">{t.appTitle}</h1>
            <p className="text-brand-700 font-medium tracking-wide">{t.tagline}</p>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-8 py-4">
        <form onSubmit={handleLogin} className="w-full space-y-5">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5 ml-1">{t.nameLabel}</label>
            <input
              type="text"
              required
              className="w-full px-5 py-3.5 rounded-xl border border-gray-200 bg-white/50 focus:bg-white focus:ring-2 focus:ring-brand-500 focus:border-transparent outline-none transition-all shadow-sm"
              placeholder={preferences.language === 'en' ? "e.g. John Doe" : "எ.கா. முஹம்மது"}
              value={preferences.name}
              onChange={e => setPreferences({...preferences, name: e.target.value})}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5 ml-1">{t.emailLabel}</label>
            <input
              type="email"
              required
              className="w-full px-5 py-3.5 rounded-xl border border-gray-200 bg-white/50 focus:bg-white focus:ring-2 focus:ring-brand-500 focus:border-transparent outline-none transition-all shadow-sm"
              placeholder="name@example.com"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5 ml-1">{t.passwordLabel}</label>
            <input
              type="password"
              required
              className="w-full px-5 py-3.5 rounded-xl border border-gray-200 bg-white/50 focus:bg-white focus:ring-2 focus:ring-brand-500 focus:border-transparent outline-none transition-all shadow-sm"
              placeholder="••••••••"
            />
          </div>
          <div className="pt-4 pb-8">
            <Button type="submit" fullWidth className="shadow-brand-500/30">{t.getStarted}</Button>
          </div>
        </form>
      </div>
    </div>
  );

  const renderSelection = () => (
    <div className="h-full flex flex-col animate-in slide-in-from-right duration-300">
      <div className="relative h-48 shrink-0 overflow-hidden">
         <img 
            src="https://images.unsplash.com/photo-1625246333195-5842b469ba9d?q=80&w=1000&auto=format&fit=crop" 
            alt="Soil and Plants" 
            className="w-full h-full object-cover"
         />
         <div className="absolute inset-0 bg-gradient-to-t from-white via-black/10 to-transparent"></div>
         <div className="absolute bottom-0 left-0 p-6 w-full">
            <h2 className="text-2xl font-bold text-gray-900 leading-tight">{t.hello}, {preferences.name}! 🌱</h2>
            <p className="text-gray-700 font-medium text-sm mt-1">{t.subtitle}</p>
         </div>
      </div>

      <div className="flex-1 space-y-6 overflow-y-auto scrollbar-hide p-6 pt-2 pb-20">
        
        {/* Location Section */}
        <div className="bg-white/80 backdrop-blur-sm p-5 rounded-2xl border border-brand-100 shadow-sm transition-shadow hover:shadow-md">
          <div className="flex items-center gap-2 mb-3 text-brand-700">
            <div className="p-2 bg-brand-50 rounded-lg">
              <MapPinIcon />
            </div>
            <span className="font-semibold">{t.locationLabel}</span>
          </div>
          <div className="space-y-3">
             <div className="flex gap-2">
                <input
                type="text"
                placeholder={t.locationPlaceholder}
                className="flex-1 px-4 py-3 rounded-xl bg-gray-50/50 border border-gray-200 focus:bg-white focus:outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-200 transition-all text-sm"
                value={preferences.location}
                onChange={(e) => setPreferences({...preferences, location: e.target.value})}
                />
            </div>
            <Button 
                variant="secondary" 
                onClick={() => setShowMap(true)} 
                fullWidth 
                className="flex items-center justify-center gap-2 py-2.5 text-sm"
            >
                <MapIcon /> {t.chooseMap}
            </Button>
          </div>
        </div>

        {/* Soil Section */}
        <div className="bg-white/80 backdrop-blur-sm p-5 rounded-2xl border border-brand-100 shadow-sm transition-shadow hover:shadow-md">
           <div className="flex items-center gap-2 mb-3 text-brand-700">
            <div className="p-2 bg-brand-50 rounded-lg">
              <DropletIcon />
            </div>
            <span className="font-semibold">{t.soilLabel}</span>
          </div>
          <div className="relative">
            <select
              className="w-full px-4 py-3 rounded-xl bg-gray-50/50 border border-gray-200 focus:bg-white focus:outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-200 appearance-none transition-all"
              value={preferences.soil}
              onChange={(e) => setPreferences({...preferences, soil: e.target.value as SoilType})}
            >
              {Object.values(SoilType).map((soil) => (
                <option key={soil} value={soil}>
                  {soilLabels[soil][preferences.language]}
                </option>
              ))}
            </select>
            <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-gray-500">
               <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m6 9 6 6 6-6"/></svg>
            </div>
          </div>
        </div>

        {/* Season Section */}
        <div className="bg-white/80 backdrop-blur-sm p-5 rounded-2xl border border-brand-100 shadow-sm transition-shadow hover:shadow-md">
           <div className="flex items-center gap-2 mb-3 text-brand-700">
            <div className="p-2 bg-brand-50 rounded-lg">
              <ThermometerIcon />
            </div>
            <span className="font-semibold">{t.seasonLabel}</span>
          </div>
          <div className="grid grid-cols-2 gap-2.5">
            {Object.values(SeasonType).map((season) => (
              <button
                key={season}
                onClick={() => setPreferences({...preferences, season})}
                className={`px-3 py-2.5 text-sm font-medium rounded-xl border transition-all duration-200 ${
                  preferences.season === season 
                    ? 'bg-brand-600 text-white border-brand-600 shadow-md shadow-brand-200 scale-[1.02]' 
                    : 'bg-white text-gray-600 border-gray-200 hover:border-brand-300 hover:bg-brand-50'
                }`}
              >
                {seasonLabels[season][preferences.language]}
              </button>
            ))}
          </div>
        </div>

        {error && <div className="text-red-600 text-sm bg-red-50 border border-red-100 p-4 rounded-xl flex items-start gap-2">
          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="mt-0.5 shrink-0"><circle cx="12" cy="12" r="10"/><line x1="12" x2="12" y1="8" y2="12"/><line x1="12" x2="12.01" y1="16" y2="16"/></svg>
          {error}
        </div>}

        <div className="pt-2">
          <Button 
            onClick={handleGenerate} 
            fullWidth 
            disabled={loading}
            className="shadow-brand-500/30"
          >
            {loading ? (
              <span className="flex items-center justify-center gap-2">
                <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                {t.analyzing}
              </span>
            ) : (
              t.findButton
            )}
          </Button>
        </div>
      </div>
    </div>
  );

  const renderResults = () => (
    <div className="h-full flex flex-col animate-in fade-in duration-500">
      <div className="relative z-10 bg-brand-900 text-white rounded-b-[2.5rem] shadow-xl overflow-hidden shrink-0">
        {/* Header Background */}
        <div className="absolute inset-0">
           <img 
              src="https://images.unsplash.com/photo-1615811361523-6bd03d7748e7?q=80&w=1000&auto=format&fit=crop" 
              className="w-full h-full object-cover opacity-60" 
              alt="Harvest"
           />
           <div className="absolute inset-0 bg-gradient-to-b from-brand-900/40 via-brand-900/60 to-brand-900/90"></div>
        </div>

        <div className="relative p-6 pb-12">
          <div className="flex justify-between items-center mb-6">
            <button 
              onClick={() => setScreen('SELECTION')} 
              className="p-2 bg-white/20 backdrop-blur-md rounded-full hover:bg-white/30 transition-colors border border-white/10"
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m15 18-6-6 6-6"/></svg>
            </button>
            <h2 className="text-xl font-bold tracking-wide">{t.suggestionsTitle}</h2>
            <div className="w-9"></div> {/* Spacer */}
          </div>
          <div>
            <p className="text-brand-100 text-sm font-medium uppercase tracking-wider mb-1 opacity-80">{t.bestSuited}</p>
            <div className="flex flex-col gap-1">
              <span className="text-2xl font-bold leading-tight line-clamp-1">{preferences.location || t.yourArea}</span>
              <div className="text-sm opacity-90 font-light flex items-center gap-3 mt-1">
                 <span className="flex items-center gap-1 bg-white/10 px-2 py-1 rounded-md backdrop-blur-sm">
                   <span className="w-1.5 h-1.5 rounded-full bg-brand-300"></span>
                   {soilLabels[preferences.soil][preferences.language]}
                 </span>
                 <span className="flex items-center gap-1 bg-white/10 px-2 py-1 rounded-md backdrop-blur-sm">
                   <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14 4v10.54a4 4 0 1 1-4 0V4a2 2 0 0 1 4 0Z"/></svg>
                   {seasonLabels[preferences.season][preferences.language]}
                 </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto -mt-6 px-5 pb-4 pt-4 space-y-5 relative z-20">
        {suggestions.map((crop, index) => (
          <div 
            key={index} 
            className="bg-white rounded-2xl shadow-lg shadow-gray-200/50 overflow-hidden transform transition-all hover:scale-[1.02] border border-gray-100"
            style={{ animationDelay: `${index * 150}ms` }}
          >
            <div className="relative h-48 w-full bg-gray-200 group">
              <img 
                src={`https://image.pollinations.ai/prompt/photorealistic close up of ${encodeURIComponent(crop.name)} plant growing in a beautiful nature garden sunlight?nologo=true&seed=${Math.floor(Math.random()*1000) + index}`} 
                alt={crop.name}
                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                loading="lazy"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-80"></div>
              <div className="absolute bottom-0 left-0 w-full p-5">
                <h3 className="text-2xl font-bold text-white tracking-wide">{crop.name}</h3>
              </div>
            </div>
            <div className="p-5">
              <p className="text-gray-600 mb-5 leading-relaxed text-[15px]">{crop.description}</p>
              
              <div className="bg-brand-50/80 rounded-xl p-4 mb-3 border border-brand-100">
                <h4 className="font-bold text-brand-800 text-xs mb-1.5 uppercase tracking-wider flex items-center gap-2">
                  <span className="text-base">✨</span> {t.whyPerfect}
                </h4>
                <p className="text-brand-900 text-sm leading-snug">{crop.suitabilityReason}</p>
              </div>

              <div className="bg-amber-50/80 rounded-xl p-4 border border-amber-100">
                 <h4 className="font-bold text-amber-800 text-xs mb-1.5 uppercase tracking-wider flex items-center gap-2">
                  <span className="text-base">💡</span> {t.proTip}
                </h4>
                <p className="text-amber-900 text-sm leading-snug">{crop.careTip}</p>
              </div>
            </div>
          </div>
        ))}

        <div className="pt-4 pb-8">
            <Button variant="secondary" fullWidth onClick={handleRestart} className="shadow-sm">
                {t.checkAnother}
            </Button>
        </div>
      </div>
    </div>
  );

  return (
    <Layout>
      {screen === 'LOGIN' && renderLogin()}
      {screen === 'SELECTION' && (
          <>
            {renderSelection()}
            {showMap && (
                <MapPicker 
                    initialLat={preferences.latitude} 
                    initialLng={preferences.longitude}
                    language={preferences.language}
                    onConfirm={handleMapConfirm}
                    onCancel={() => setShowMap(false)}
                />
            )}
          </>
      )}
      {screen === 'RESULTS' && renderResults()}
    </Layout>
  );
};

export default App;