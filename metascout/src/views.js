// Simulated role-based views (RBAC for the demo only: no login, no real permissions).
export const TAB_LABELS = {
  hub: 'Players', builder: 'Team Builder', compare: 'Compare', map: 'Role Map', report: 'Report',
  plans: 'Plans', me: 'My Profile', data: 'Data', rules: 'Scoring Rules',
}

export const VIEWS = {
  coach: {
    label: 'Coach', tagline: 'You run a team and decide who to sign.', color: '#C6FF3D',
    tabs: ['hub', 'builder', 'compare', 'map', 'report', 'plans'], home: 'hub', extra: ['profile'], canBuild: true,
  },
  analyst: {
    label: 'Analyst', tagline: 'You write scouting reports for teams.', color: '#5CC8FF',
    tabs: ['hub', 'compare', 'map', 'report'], home: 'hub', extra: ['profile'], canBuild: false,
  },
  player: {
    label: 'Player', tagline: 'You check how scouts see you.', color: '#3DF2B0',
    tabs: ['me', 'map', 'report'], home: 'me', extra: [], canBuild: false,
  },
  admin: {
    label: 'Admin', tagline: 'You run the platform and its data.', color: '#FFB224',
    tabs: ['data', 'rules', 'plans'], home: 'data', extra: [], canBuild: false,
  },
}

export const allowed = (view, screen) => VIEWS[view].tabs.includes(screen) || VIEWS[view].extra.includes(screen)
