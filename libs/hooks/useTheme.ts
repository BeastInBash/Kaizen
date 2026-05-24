
import { ThemeContext } from '@/libs/context/theme-context'
import { useContext } from 'react'

export const useTheme = () =>
    useContext(ThemeContext)
