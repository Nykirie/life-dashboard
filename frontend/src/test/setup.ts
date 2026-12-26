import '@testing-library/jest-dom/vitest'
import { configure } from '@testing-library/react'

// The default of one second is too short on a busy computer.
configure({ asyncUtilTimeout: 4000 })

// jsdom has no layout, so it cannot scroll.
window.scrollTo = () => {}
