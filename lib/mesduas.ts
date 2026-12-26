import { AdhkarItem, DuaEntry, DUA_COLLECTION, MES_DUAS } from "./data";

// Pour quelle situation : une phrase par dua des vidéos.
const SIT: Record<string, string> = {
  "vd-01": "Quand tu te sens dépassé, vaincu par les événements, et que tu as besoin de secours.",
  "vd-02": "Quand tu as besoin d'un bien précis (rizq, aide, solution) et que tu ne sais pas d'où il viendra.",
  "vd-03": "Quand tu te sens seul ou que tu demandes une descendance, un soutien.",
  "vd-04": "Dans la maladie ou une épreuve du corps : tu t'en remets à la miséricorde d'Allah.",
  "vd-05": "Après un bon acte ou une demande : demander à Allah de l'accepter.",
  "vd-06": "Avant une tâche difficile (examen, discussion, démarche) : demander l'apaisement et la facilité.",
  "vd-07": "Après une faute : reconnaître ses torts et demander pardon.",
  "vd-08": "Dans l'angoisse, enfermé dans une situation sans issue : c'est la dua de la détresse.",
  "vd-09": "Quand tu demandes un rizq large, licite et inattendu, et un cœur réparé.",
  "vd-10": "Quand ton revenu ne suffit pas et que tu demandes l'aisance.",
  "vd-11": "Pour demander la baraka dans ta vie, ton rizq et ton cœur.",
  "vd-12": "Quand tu veux te placer sous la protection d'Allah : peur, mauvais œil, nuisances.",
  "vd-13": "Pour te protéger de la mécréance, de la pauvreté et du tourment de la tombe.",
  "vd-14": "Pour demander la santé du corps, de l'ouïe et de la vue (×3).",
  "vd-15": "Quand tout semble bloqué, que les gens t'ont rejeté ou que tu te sens faible.",
  "vd-16": "La nuit, surtout en fin de nuit, quand quelque chose te paraît trop dur.",
  "vd-17": "Quand tu es triste, à l'étroit, ou malade.",
  "vd-18": "Quand tu as peur de manquer ou de ce qui vient : demander la sécurité.",
  "vd-19": "Pour demander la santé et que tout ce qu'Allah décide pour toi soit un bien.",
  "vd-20": "Pour te protéger de la faim, de la trahison et des mauvaises compagnies.",
  "vd-21": "Pour aimer la foi, détester la désobéissance, et te protéger du mal de ce qui t'est donné.",
  "vd-22": "Pour remercier Allah, bénir tes parents et demander une bonne descendance.",
  "vd-23": "Quand ta vie est dure : demander la facilité et le pardon.",
  "vd-24": "Quand un pan de ta vie semble mort : travail, relation, projet, cœur.",
  "vd-25": "Pour une grande demande, en passant par l'unicité d'Allah.",
  "vd-26": "Quand tu te sens fragile et que tu veux t'en remettre à Allah, pas à toi. Aussi dite avant de dormir ou en fin de nuit (à vérifier).",
  "vd-27": "Dhikr court à répéter dans la journée (×10).",
  "vd-28": "Dhikr du quotidien : quatre formules, chacune ×10.",
  "vd-29": "Dhikr court ×10 pour garder le cœur occupé.",
  "vd-30": "Quand tu te sens à l'étroit dans ta vie ou angoissé par l'au-delà.",
  "vd-31": "Face à une injustice ou une agression : demander l'aide et la victoire d'Allah.",
  "vd-32": "Pour devenir plus reconnaissant et plus pieux, et que le cœur soit guidé.",
  "vd-33": "Quand tu dépends des gens et que tu veux ne dépendre que d'Allah.",
  "vd-34": "Au début d'une étude, d'un examen ou d'un projet.",
  "vd-35": "Après la prière du besoin (deux rakaas) pour une demande importante.",
  "vd-36": "Quand tu attends qu'une porte s'ouvre : travail, rizq, solution.",
  "vd-37": "Pour la baraka dans ta maison, un cœur content, la modération.",
  "vd-38": "Pour te placer sous la garde d'Allah par la lumière de Son Visage.",
  "vd-39": "Pour te protéger des démons, des bêtes nuisibles et du mauvais œil.",
  "vd-40": "Quand tu comptes trop sur toi et que tu veux t'appuyer sur Allah.",
  "vd-41": "Pour demander pardon : une fois par jour, par nuit ou par mois, en comptant sur les doigts.",
  "vd-42": "Quand tu as peur de la pauvreté et que tu demandes l'aisance.",
  "vd-44": "Quand tes affaires sont bloquées : demander à Allah de tout faciliter et de te mettre les gens à ton service.",
  "vd-45": "Quand la tête est pleine de pensées, d'angoisse ou de décisions à prendre.",
  "vd-46": "Quand tu veux demander la santé pour ta mère : corps, ouïe, vue.",
  "vd-47": "Quand tu la sais loin ou fragile : la confier à Allah.",
  "vd-48": "Quand elle traverse une épreuve ou une injustice.",
  "vd-49": "Pour sa piété, son repentir et un cœur apaisé.",
  "vd-50": "Pour son rizq : qu'elle se suffise du licite et d'Allah.",
  "vd-51": "Pour la protéger de tous les côtés et apaiser ses craintes.",
  "vd-52": "Chaque soir avant de dormir : demander un rizq et un bien inattendus.",
  "vd-53": "Quand tu te réveilles la nuit : dhikr puis « Allahumma ighfir li ».",
  "vd-54": "Quand tu cherches une belle maison, un logement apaisant.",
  "vd-55": "Quand tu cherches une maison ou un lieu de vie béni.",
  "vd-56": "Quand tu souhaites partir pour la omra.",
  "vd-57": "Pour aimer Allah, ceux qui L'aiment et les actes qui rapprochent de Lui.",
  "vd-58": "Quand tu demandes une union licite avec la personne aimée.",
  "vd-59": "Quand ton cœur est attaché à quelqu'un et que tu t'en remets à Allah.",
  "vd-60": "Quand tu attends une réponse ou un miracle et que tu veux la paix du cœur.",
  "vd-61": "Face à un agresseur ou un danger imminent : demander le secours d'Allah.",
  "vd-62": "Pour demander pardon de tous tes péchés, volontaires ou non.",
  "vd-63": "Quand tu regrettes une prière manquée.",
  "vd-64": "Pour demander le Paradis et la protection du Feu.",
  "vd-65": "Pendant la prière du besoin, en sujud, avant ta demande.",
  "vd-66": "Pour confier à Allah la personne que tu aimes.",
  "vd-67": "Pour le bonheur et la protection de celle que tu aimes.",
  "vd-68": "En sujud : demander la réconciliation et que vos cœurs soient un bien l'un pour l'autre.",
  "vd-69": "Juste avant de prendre la parole : au tribunal, en entretien, en réunion, devant du monde.",
  "vd-43": "Après un péché, ou quand tu crains que tes fautes soient trop lourdes.",
};

// Mes 11 duas perso : traduction, situation, et rubriques de « Duas occasionnelles » où elles apparaissent aussi.
const PERSO: Record<string, { fr: string; sit: string; topics: string[] }> = {
  "mes-ouverture": {
    fr: "Au nom d'Allah, le Tout Miséricordieux, le Très Miséricordieux. Louange à Allah, Seigneur des mondes. Ô Allah, Tu es le Fort et je suis le faible, Tu es le Riche et j'ai besoin de Toi. Il n'y a de force ni de puissance que par Toi. Allah nous suffit, quel excellent garant.",
    sit: "Au début de tes duas : glorifier Allah avant de demander.", topics: ["quotidien"] },
  "mes-repentir": {
    fr: "Ô Allah, je reviens vers Toi repentant, regrettant mes manquements. Seigneur, je me suis fait du tort : pardonne-moi. Ô Allah, Tu es mon Seigneur, il n'y a de dieu que Toi, Tu m'as créé et je suis Ton serviteur. Je reconnais Tes bienfaits sur moi et je reconnais mon péché : pardonne-moi, nul ne pardonne les péchés sinon Toi. Seigneur, pardonne-moi et accepte mon repentir, Tu es Celui qui accueille le repentir, le Miséricordieux.",
    sit: "Quand tu as fauté, ou chaque jour pour revenir vers Allah.", topics: ["istighfar", "tawbah"] },
  "mes-coeur": {
    fr: "Seigneur, ouvre-moi la poitrine, facilite-moi ma tâche, ôte de mon cœur ce qui l'alourdit. Ô Allah, je suis Ton serviteur, mon sort est entre Tes mains : délivre-moi de mon étroitesse.",
    sit: "Quand le cœur est lourd, serré, angoissé.", topics: ["tristesse", "sabr"] },
  "mes-proches": {
    fr: "Notre Seigneur, pardonne-nous ainsi qu'à nos frères et à ceux qui travaillent avec nous. Ne mets dans nos cœurs aucune rancœur envers eux, unis nos cœurs, protège-les comme Tu protèges ce que Tu aimes et accorde-leur de Ta vaste faveur.",
    sit: "Pour ton équipe, tes proches, tes frères : les protéger, apaiser les cœurs.", topics: ["fraternite", "famille"] },
  "mes-parents": {
    fr: "Seigneur, pardonne-moi ainsi qu'à mes parents, fais-leur miséricorde comme ils m'ont élevé petit. Ô Allah, prolonge leur vie dans Ton obéissance et leur santé, et bénis leur subsistance.",
    sit: "Pour tes parents : miséricorde, santé, longue vie dans l'obéissance.", topics: ["parents", "famille"] },
  "mes-visa": {
    fr: "Mon Seigneur, rien n'est facile sauf ce que Tu rends facile. Ô Allah, facilite mon voyage et mes papiers, ouvre-moi une porte qui était fermée et fais-moi une issue de toute difficulté.",
    sit: "Pour une démarche, un visa, un voyage bloqué.", topics: ["besoin", "voyage"] },
  "mes-projets": {
    fr: "Seigneur, ouvre-moi la poitrine et facilite-moi ma tâche. Ô Allah, facilite mes affaires, bénis mes projets, aide-moi à accomplir ce qui est bon pour moi et à porter cette responsabilité, et rends-la utile pour moi et pour les autres.",
    sit: "Pour tes projets et ton travail : facilité, baraka, utilité.", topics: ["rizq", "commerce"] },
  "mes-doute": {
    fr: "Seigneur, au sujet de ce nouveau projet sur lequel mon cœur hésite : ô Allah, si Tu sais que c'est un bien pour moi dans ma religion et ma vie, facilite-le-moi et bénis-le ; si Tu sais que c'est un mal pour moi, détourne-le de moi, destine-moi le bien où qu'il soit, puis rends-moi satisfait.",
    sit: "Quand tu hésites sur une décision (istikhara).", topics: ["istikhara"] },
  "mes-mariage": {
    fr: "Seigneur, unis nos cœurs et rassemble-nous dans Ton amour et Ton obéissance. Notre Seigneur, accorde-nous, dans nos épouses et nos descendants, la joie des yeux. Ô Allah, apaise ma solitude et accorde-moi une épouse pieuse, pure et sage, apaisement de mon cœur et aide dans Ton obéissance.",
    sit: "Pour demander une épouse pieuse et un foyer uni.", topics: ["mariage"] },
  "mes-saro": {
    fr: "Seigneur, mon frère traverse des moments difficiles. Ô Allah, dissipe sa détresse, facilite-lui ses affaires, change sa difficulté en facilité, ôte ce qui l'accable et aide-le comme Tu aides celui qui s'en remet bien à Toi.",
    sit: "Pour un frère ou un ami qui traverse une épreuve.", topics: ["fraternite", "sabr"] },
  "mes-cloture": {
    fr: "Ô Allah, je Te demande le pardon et le bien-être dans ce monde et dans l'autre. Notre Seigneur, donne-nous une belle part ici-bas et dans l'au-delà, et protège-nous du châtiment du Feu. Ô Allah, prie sur notre Prophète Muhammad et salue-le. Louange à Allah, Seigneur des mondes.",
    sit: "Pour clore tes duas.", topics: ["quotidien"] },
};


/** Mes 11 duas perso, enrichies (traduction + situation) */
export const MES_ITEMS: AdhkarItem[] = MES_DUAS.map(i => ({
  ...i, french: PERSO[i.id]?.fr, situation: PERSO[i.id]?.sit, source: "Mes duas personnelles",
}));

/** Duas perso ajoutées dans chaque rubrique de « Duas occasionnelles » */
export const PERSONAL_ENTRIES: DuaEntry[] = MES_DUAS.flatMap(i => {
  const p = PERSO[i.id];
  if (!p) return [];
  const title = i.title.split(" — ")[0];
  return p.topics.map((t, k) => ({
    id: `${i.id}~${k}`, arabic: i.arabic, french: p.fr,
    when: `${title} · ${p.sit}`, source: "Mes duas personnelles", topic: t,
  }));
});


/** DuaEntry → ligne du lecteur */
export function entryToItem(d: DuaEntry): AdhkarItem {
  const parts = (d.when ?? "").split(" · ");
  const title = parts[0] || "Invocation";
  const situation = SIT[d.id] ?? (parts.length > 1 ? parts.slice(1).join(" · ") : title);
  const reps = d.times && d.times > 0 ? d.times : 1;
  return {
    id: d.id, title, arabic: d.arabic, repetitions: reps, isCounter: reps >= 10,
    french: d.french, situation, source: d.source,
  };
}

const vd = (...n: number[]) =>
  n.map(k => DUA_COLLECTION.find(d => d.id === `vd-${String(k).padStart(2, "0")}`)).filter(Boolean).map(d => entryToItem(d as DuaEntry));

export type MesCategory = { id: string; emoji: string; title: string; desc: string; items: AdhkarItem[] };

export const MES_CATEGORIES: MesCategory[] = [
  { id: "quotidien", emoji: "🤲", title: "Mes duas du quotidien", desc: "Mon enchaînement personnel", items: MES_ITEMS },
  { id: "maman", emoji: "🤱", title: "Pour ma mère", desc: "Santé, protection, rizq, cœur", items: vd(46, 47, 48, 49, 50, 51) },
  { id: "prophetes", emoji: "🌙", title: "Duas des prophètes", desc: "Nuh, Musa, Ayyub, Yunus…", items: vd(1, 2, 3, 4, 5, 6, 7, 8) },
  { id: "besoin", emoji: "🚪", title: "Portes fermées", desc: "Quand tout est bloqué", items: vd(15, 16, 17, 35, 44, 65) },
  { id: "rizq", emoji: "💰", title: "Rizq et baraka", desc: "Subsistance, aisance, ouverture", items: vd(9, 10, 11, 36, 37, 42, 52) },
  { id: "protection", emoji: "🛡️", title: "Protection et santé", desc: "Se placer sous la garde d'Allah", items: vd(12, 13, 14, 19, 20, 38, 39, 61) },
  { id: "coeur", emoji: "💙", title: "Cœur apaisé", desc: "Détresse, peur, étroitesse", items: vd(18, 23, 26, 30, 45, 60) },
  { id: "foi", emoji: "🌸", title: "Foi et gratitude", desc: "Remercier, aimer la foi", items: vd(21, 22, 25, 32, 33, 57, 64) },
  { id: "guidance", emoji: "🧭", title: "Réussite et guidance", desc: "Études, projets, victoire", items: vd(24, 31, 34, 40, 69) },
  { id: "mariage", emoji: "💍", title: "Mariage et cœur", desc: "Union licite, la personne aimée", items: vd(58, 59, 66, 67, 68) },
  { id: "maison", emoji: "🏠", title: "Maison et omra", desc: "Un lieu béni, un voyage sacré", items: vd(54, 55, 56) },
  { id: "pardon", emoji: "🌿", title: "Pardon et repentir", desc: "Revenir vers Allah", items: vd(41, 43, 62, 63) },
  { id: "dhikr", emoji: "📿", title: "Dhikr et nuit", desc: "Dhikr courts, réveil de nuit", items: vd(27, 28, 29, 53) },
];

export const ALL_MES_IDS = MES_CATEGORIES.flatMap(c => c.items.map(i => i.id));

// Les duas des vidéos rejoignent les rubriques de « Duas occasionnelles » (plus de rubrique « vidéos »).
const CAT_TOPIC: Record<string, string> = {
  maman: "parents", prophetes: "prophetes", besoin: "besoin", rizq: "rizq", protection: "protection",
  coeur: "tristesse", foi: "foi", guidance: "connaissance", mariage: "mariage", maison: "maison",
  pardon: "istighfar", dhikr: "dhikr",
};
const topicOf: Record<string, string> = {};
for (const c of MES_CATEGORIES) if (CAT_TOPIC[c.id]) for (const i of c.items) topicOf[i.id] = CAT_TOPIC[c.id];

export const ALL_DUAS: DuaEntry[] = [
  ...DUA_COLLECTION.map(d => (d.topic === "videos" && topicOf[d.id] ? { ...d, topic: topicOf[d.id] } : d)),
  ...PERSONAL_ENTRIES,
];
export const DUA_BY_ID: Record<string, DuaEntry> = Object.fromEntries(ALL_DUAS.map(d => [d.id, d]));

/** ids déjà dans « Mes duas » (catégories) — y compris les copies perso rangées dans les rubriques */
export const MES_LOCKED_IDS: string[] = [...ALL_MES_IDS, ...PERSONAL_ENTRIES.map(e => e.id)];
