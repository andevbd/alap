// Country list for matching. Flag images come from flagcdn.com.
export const COUNTRIES = [
  ['BD', 'Bangladesh'], ['IN', 'India'], ['PK', 'Pakistan'], ['NP', 'Nepal'],
  ['LK', 'Sri Lanka'], ['MM', 'Myanmar'], ['BT', 'Bhutan'], ['MV', 'Maldives'],
  ['AF', 'Afghanistan'], ['SA', 'Saudi Arabia'], ['AE', 'UAE'], ['QA', 'Qatar'],
  ['KW', 'Kuwait'], ['OM', 'Oman'], ['MY', 'Malaysia'], ['SG', 'Singapore'],
  ['ID', 'Indonesia'], ['TH', 'Thailand'], ['PH', 'Philippines'], ['VN', 'Vietnam'],
  ['CN', 'China'], ['JP', 'Japan'], ['KR', 'South Korea'], ['TR', 'Türkiye'],
  ['EG', 'Egypt'], ['NG', 'Nigeria'], ['KE', 'Kenya'], ['ZA', 'South Africa'],
  ['GB', 'United Kingdom'], ['US', 'United States'], ['CA', 'Canada'],
  ['AU', 'Australia'], ['DE', 'Germany'], ['FR', 'France'], ['IT', 'Italy'],
  ['ES', 'Spain'], ['PT', 'Portugal'], ['NL', 'Netherlands'], ['SE', 'Sweden'],
  ['BR', 'Brazil'], ['MX', 'Mexico'], ['AR', 'Argentina'], ['RU', 'Russia'],
  ['UA', 'Ukraine'], ['PL', 'Poland']
].map(([code, name]) => ({ code, name }));

export const flagUrl = (code) =>
  `https://flagcdn.com/w40/${String(code).toLowerCase()}.png`;

export const countryName = (code) =>
  COUNTRIES.find((c) => c.code === code)?.name || code;
