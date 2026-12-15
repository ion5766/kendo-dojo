/* ============================================================
   KENDO DOJO · DATOS COMPARTIDOS (app y panel de moderadores)
   ============================================================ */
/* Federaciones nacionales de kendo afiliadas a la FIK (Federación Internacional de Kendo).
   Fuente: lista de miembros de la FIK (kendo-fik.org / Wikipedia), revisada en diciembre de 2026.
   [código de país, país, nombre de la federación] */
export const FEDS = [
  ['América', [
    ['AR', 'Argentina', 'Federación Argentina de Kendo (FAK)'],
    ['AW', 'Aruba', 'Kendo Aruba / Bun Bu Itchi (estatus especial)'],
    ['BO', 'Bolivia', 'Asociación Boliviana de Kendo (ABK)'],
    ['BR', 'Brasil', 'Confederação Brasileira de Kendo (CBK)'],
    ['CA', 'Canadá', 'Canadian Kendo Federation (CKF)'],
    ['CL', 'Chile', 'Federación Chilena de Kendo'],
    ['CO', 'Colombia', 'Asociación Colombiana de Kendo'],
    ['CR', 'Costa Rica', 'Asociación de Kendo Daigo Tsuji de Costa Rica'],
    ['CU', 'Cuba', 'Asociación Cubana de Kendo e Iaido (ACKI)'],
    ['EC', 'Ecuador', 'Asociación Ecuatoriana de Kendo'],
    ['SV', 'El Salvador', 'Federación Salvadoreña de Kendo e Iaido'],
    ['US', 'Estados Unidos', 'All United States Kendo Federation (AUSKF)'],
    ['GT', 'Guatemala', 'Asociación de Kendo de Guatemala'],
    ['HI', 'Hawái', 'Hawaii Kendo Federation (HKF)'],
    ['HN', 'Honduras', 'Asociación de Kendo e Iaido de Honduras'],
    ['MX', 'México', 'Federación Mexicana de Kendo (FMK)'],
    ['PA', 'Panamá', 'All Panamá Kendo Dojo'],
    ['PE', 'Perú', 'Federación Deportiva Nacional de Kendo del Perú (FDNKP)'],
    ['PR', 'Puerto Rico', 'Federación Puertorriqueña de Kendo e Iaido'],
    ['DO', 'República Dominicana', 'Federación Dominicana de Kendo'],
    ['TT', 'Trinidad y Tobago', 'Kendo Federation of Trinidad & Tobago'],
    ['UY', 'Uruguay', 'Asociación Uruguaya de Kendo-Iaido (AUKI)'],
    ['VE', 'Venezuela', 'Federación Venezolana de Kendo (FVK)']
  ]],
  ['Asia', [
    ['CN', 'China', 'Chinese Kendo Network (中国剑道网)'],
    ['KR', 'Corea del Sur', 'Korea Kendo Association (KKA)'],
    ['PH', 'Filipinas', 'United Kendo Federation of the Philippines'],
    ['HK', 'Hong Kong', 'Kendo Association of Hong Kong, China'],
    ['ID', 'Indonesia', 'Indonesian Kendo Association'],
    ['IL', 'Israel', 'Israel Kendo & Budo Federation (IKBF)'],
    ['JP', 'Japón', 'All Japan Kendo Federation (ZNKR / 全日本剣道連盟)'],
    ['JO', 'Jordania', 'Jordan Kendo Federation (JKF)'],
    ['MO', 'Macao', 'Macau SAR Kendo Associations Union (estatus especial)'],
    ['MY', 'Malasia', 'Malaysia Kendo Association (MKA)'],
    ['MN', 'Mongolia', 'Mongolian Kendo Federation (MKF)'],
    ['SG', 'Singapur', 'Singapore Kendo Club'],
    ['TW', 'Taiwán', 'Republic of China Kendo Federation (中華民國劍道協會)'],
    ['TH', 'Tailandia', 'Thailand Kendo Club'],
    ['UZ', 'Uzbekistán', 'Uzbekistan Kendo Federation (UzKF)']
  ]],
  ['Oceanía', [
    ['AU', 'Australia', 'Australian Kendo Renmei (AKR)'],
    ['NZ', 'Nueva Zelanda', 'New Zealand Kendo Federation (NZKF)']
  ]],
  ['Europa', [
    ['DE', 'Alemania', 'Deutscher Kendo Bund (DKenB)'],
    ['AT', 'Austria', 'Austrian Kendo Association (AKA)'],
    ['BE', 'Bélgica', 'All Belgium Kendo Federation (ABKF)'],
    ['BG', 'Bulgaria', 'Bulgarian Kendo Federation (BKF)'],
    ['HR', 'Croacia', 'Croatian Kendo Association (CKA)'],
    ['DK', 'Dinamarca', 'Danish Kendo Federation (DKF)'],
    ['SK', 'Eslovaquia', 'Slovak Kendo Federation (SKF)'],
    ['SI', 'Eslovenia', 'Kendo Federation of Slovenia (KFSLO)'],
    ['ES', 'España', 'Real Federación Española de Judo y Deportes Asociados (RFEJYDA)'],
    ['EE', 'Estonia', 'Estonian Kendo Federation (EsKF)'],
    ['FI', 'Finlandia', 'Finnish Kendo Association (FKA)'],
    ['FR', 'Francia', 'Comité National de Kendo et Disciplines Rattachées (CNKDR)'],
    ['GE', 'Georgia', 'Georgian Kendo Association (GKA)'],
    ['GR', 'Grecia', 'Hellenic Kendo Iaido Naginata Federation (HKINF)'],
    ['HU', 'Hungría', 'Hungarian Kendo, Iaido and Jodo Federation (HKF)'],
    ['IE', 'Irlanda', 'Kendo na hÉireann (KnhÉ)'],
    ['IT', 'Italia', 'Confederazione Italiana Kendo (CIK)'],
    ['LV', 'Letonia', 'Latvian Kendo Federation (LKF)'],
    ['LT', 'Lituania', 'Lithuanian Kendo Association (LKA)'],
    ['LU', 'Luxemburgo', 'Fédération Luxembourgeoise des Arts Martiaux (FLAM)'],
    ['MK', 'Macedonia del Norte', 'Macedonian Kendo-Iaido Federation (MKIF)'],
    ['MT', 'Malta', 'Maltese Kendo Federation (MKF)'],
    ['MD', 'Moldavia', 'Kendo Federation of the Republic of Moldova'],
    ['ME', 'Montenegro', 'Montenegrin Kendo Federation (KSCG)'],
    ['NO', 'Noruega', 'Norges Kendo Komité (NKK)'],
    ['NL', 'Países Bajos', 'Nederlandse Kendo Renmei (NKR)'],
    ['PL', 'Polonia', 'Polski Związek Kendo (PZK)'],
    ['PT', 'Portugal', 'Associação Portuguesa de Kendo (APK)'],
    ['GB', 'Reino Unido', 'British Kendo Association (BKA)'],
    ['CZ', 'República Checa', 'Czech Kendo Federation (CKF)'],
    ['RO', 'Rumania', 'Asociația Cluburilor de Kendo, Iaido și Jodo (ACKIJ)'],
    ['RU', 'Rusia', 'Russian Kendo Federation (RKF)'],
    ['RS', 'Serbia', 'Serbian Kendo Federation (SKF)'],
    ['SE', 'Suecia', 'Svenska Kendoförbundet (SB&K)'],
    ['CH', 'Suiza', 'Swiss Kendo + Iaido SJV/FSJ (SKI)'],
    ['TR', 'Turquía', 'Turkish Kendo Association (TKC)'],
    ['UA', 'Ucrania', 'Ukraine Kendo Federation (UKF)']
  ]],
  ['África', [
    ['MG', 'Madagascar', 'Fédération Malagasy de Kendo (FMKDA)'],
    ['MA', 'Marruecos', 'Fédération Royale Marocaine d\'Aïkido, Iaido et Arts Martiaux (FRMAIAM)'],
    ['MZ', 'Mozambique', 'Associação de Kendo e Iaido de Moçambique (AKIMO)'],
    ['ZA', 'Sudáfrica', 'South African Kendo Federation (SAKF)'],
    ['TN', 'Túnez', 'Association Sportive de Kendo (ASK)']
  ]]
];
export const FED_LISTA = FEDS.flatMap(([, l]) => l);
export const fedDePais = p => { const f = FED_LISTA.find(x => x[0] === p); return f ? f[2] : ''; };

/* Nombre en español de cada país (código → nombre) */
export const NOMBRES_PAIS = Object.fromEntries(FED_LISTA.map(([c, n]) => [c, n]));

/* Clave única de un dojo dentro de su país: sin tildes, en minúsculas y sin espacios extra.
   «Dojo  Lima Kendo Kai» y «dojo lima kendo kai» dan la misma clave. */
export const claveDojo = nombre => nombre.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
  .replace(/[^\p{L}\p{N}]+/gu, '-').replace(/^-+|-+$/g, '').slice(0, 80);

/* Banderita (imagen) a partir del código de país */
export const bandera = p => p ? `<img class="flag" src="https://flagcdn.com/20x15/${(p === 'HI' ? 'us' : p).toLowerCase()}.png" alt="" width="20" height="15" loading="lazy">` : '';
