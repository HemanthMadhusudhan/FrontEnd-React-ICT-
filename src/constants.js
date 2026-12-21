export const institution = "Hogwarts School";
export const fullInstitution = "Hogwarts School of Witchcraft and Wizardry";
export const commonDescription =
  "Hogwarts School offers magical study across four historic Houses, arcane laboratories and student services.";

export const HOGWARTS_HOUSES = [
  {
    id: "gryffindor",
    name: "Gryffindor",
    motto: "Bravery, nerve and chivalry",
    founder: "Godric Gryffindor",
    head: "Professor Minerva McGonagall",
    element: "Fire · Gryffindor Tower",
    color: "#740001",
    accent: "#D3A625",
    shaderPreset: "Gryffindor Hearth",
    logoPreset: "Gryffindor Ember",
  },
  {
    id: "slytherin",
    name: "Slytherin",
    motto: "Ambition, cunning and resourcefulness",
    founder: "Salazar Slytherin",
    head: "Professor Severus Snape",
    element: "Water · Black Lake Dungeons",
    color: "#1A472A",
    accent: "#A5B1C2",
    shaderPreset: "Black Lake Dusk",
    logoPreset: "Slytherin Mercury",
  },
  {
    id: "ravenclaw",
    name: "Ravenclaw",
    motto: "Wit, learning and wisdom",
    founder: "Rowena Ravenclaw",
    head: "Professor Filius Flitwick",
    element: "Air · West Clock Tower",
    color: "#0E1A40",
    accent: "#946B2D",
    shaderPreset: "Astronomy Tower",
    logoPreset: "Ravenclaw Ink",
  },
  {
    id: "hufflepuff",
    name: "Hufflepuff",
    motto: "Dedication, patience and loyalty",
    founder: "Helga Hufflepuff",
    head: "Professor Pomona Sprout",
    element: "Earth · Greenhouse Vaults",
    color: "#372E29",
    accent: "#ECB939",
    shaderPreset: "Highland Parchment",
    logoPreset: "Hogwarts Gold",
  },
];

export const primaryLinks = [
  ["Home", "/"],
  ["About", "/about"],
  ["Curriculum", "/departments"],
  ["Faculty", "/faculty"],
  ["Honors", "/achievements"],
  ["Gallery", "/gallery", "nav-gallery"],
  ["Owl Post", "/contact"],
];

export const footerGroups = [
  {
    heading: "Castle & Academics",
    links: [
      ["Homepage", "/"],
      ["About Hogwarts", "/about"],
      ["Departments", "/departments"],
      ["Professors & Heads", "/faculty"],
      ["House Honors", "/achievements"],
      ["Guild Careers", "/placements"],
    ],
  },
  {
    heading: "Students & Admissions",
    links: [
      ["Student Login", "/login"],
      ["Enroll / Signup", "/signup"],
      ["Owl Post Enquiry", "/quick-enquiry"],
      ["Frequently Asked", "/faq"],
      ["Castle Gallery", "/gallery"],
      ["Contact Owlery", "/contact"],
    ],
  },
  {
    heading: "Governance",
    links: [
      ["Castle Charter & Terms", "/terms"],
      ["Privacy Notice", "/privacy"],
    ],
  },
];
