import { useTranslation } from "react-i18next";
import "./LanguageSwitcher.css";

const languages = [
    { code: "en", label: "EN", name: "English" },
    { code: "hi", label: "हि", name: "Hindi" },
    { code: "mr", label: "म", name: "Marathi" },
];

const LanguageSwitcher = () => {
    const { i18n } = useTranslation();
    const currentLang = i18n.language?.slice(0, 2) || "en";

    const handleChange = (e) => {
        i18n.changeLanguage(e.target.value);
    };

    return (
        <div className="lang-switcher">
            <span className="lang-icon">🌐</span>
            <select
                value={currentLang}
                onChange={handleChange}
                className="lang-select"
                aria-label="Select language"
            >
                {languages.map((lang) => (
                    <option key={lang.code} value={lang.code}>
                        {lang.label} {lang.name}
                    </option>
                ))}
            </select>
        </div>
    );
};

export default LanguageSwitcher;
