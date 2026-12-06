import { createContext, useContext } from 'react'

// The "01 /", "02 /" number in a screen heading = that screen's position in the tab bar of the current view,
// so it always matches the tab and the keyboard shortcut (1 to 6).
export const NavIndex = createContext(null)
export const useNavIndex = () => useContext(NavIndex)
