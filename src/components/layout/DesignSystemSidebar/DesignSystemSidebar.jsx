import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { ChevronRight, Palette, Type, Component, LayoutGrid, PanelLeft, FileText, Square, Circle, TextCursorInput, ListFilter, Home, Wrench } from 'lucide-react'
import logoLight from '../../../assets/images/logo/logo-light.png'

const sections = [
  {
    id: 'colors',
    label: 'Colores',
    icon: Palette,
  },
  {
    id: 'typography',
    label: 'Tipografía',
    icon: Type,
  },
  {
    id: 'components',
    label: 'Componentes',
    icon: Component,
    subsections: [
      { id: 'ds-component-sidebaritem', label: 'SidebarItem' },
      { id: 'ds-component-sectionheader', label: 'SectionHeader' },
      { id: 'ds-component-backbutton', label: 'BackButton' },
      { id: 'ds-component-button', label: 'Button' },
      { id: 'ds-component-card', label: 'Card' },
      { id: 'ds-component-fab', label: 'Fab' },
      { id: 'ds-component-input', label: 'Input' },
      { id: 'ds-component-select', label: 'Select' },
      { id: 'ds-component-filtertoolbar', label: 'FilterToolbar' },
      { id: 'ds-component-table', label: 'Table' },
      { id: 'ds-component-modal', label: 'Modal' },
      { id: 'ds-component-emptystate', label: 'EmptyState' },
      { id: 'ds-component-statusbadge', label: 'StatusBadge' },
      { id: 'ds-component-datarow', label: 'DataRow' },
      { id: 'ds-component-confirmmodal', label: 'ConfirmModal' },
      { id: 'ds-component-categoriesmodal', label: 'CategoriesModal' },
      { id: 'ds-component-tooltip', label: 'Tooltip' },
      { id: 'ds-component-toast', label: 'Toast' },
    ],
  },
  {
    id: 'utilities',
    label: 'Utilidades',
    icon: Wrench,
    subsections: [
      { id: 'ds-component-formatters', label: 'Formatters' },
      { id: 'ds-component-useclickoutside', label: 'useClickOutside' },
      { id: 'ds-component-uselistfilters', label: 'useListFilters' },
      { id: 'ds-component-useformwithreset', label: 'useFormWithReset' },
    ],
  },
]

function DesignSystemSidebar() {
  const [activeSection, setActiveSection] = useState('')
  const [expandedSections, setExpandedSections] = useState(['components', 'utilities'])

  useEffect(() => {
    const getAbsoluteTop = (element) => element.getBoundingClientRect().top + window.scrollY

    const handleScroll = () => {
      const scrollPosition = window.scrollY + 100

      for (const section of sections) {
        const element = document.getElementById(section.id)
        if (element) {
          const sectionTop = getAbsoluteTop(element)
          const sectionHeight = element.getBoundingClientRect().height
          if (scrollPosition >= sectionTop && scrollPosition < sectionTop + sectionHeight) {
            if (section.subsections) {
              for (const sub of section.subsections) {
                const subElement = document.getElementById(sub.id)
                if (subElement) {
                  const subTop = getAbsoluteTop(subElement)
                  const subHeight = subElement.getBoundingClientRect().height
                  if (scrollPosition >= subTop && scrollPosition < subTop + subHeight) {
                    setActiveSection(sub.id)
                    return
                  }
                }
              }
            }
            setActiveSection(section.id)
            return
          }
        }
      }
    }

    window.addEventListener('scroll', handleScroll)
    handleScroll()

    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  const handleClick = (id) => {
    const element = document.getElementById(id)
    if (element) {
      const offset = 80
      const elementPosition = element.getBoundingClientRect().top
      const offsetPosition = elementPosition + window.pageYOffset - offset

      window.scrollTo({
        top: offsetPosition,
        behavior: 'smooth',
      })
    }
  }

  const toggleSection = (sectionId) => {
    setExpandedSections((prev) =>
      prev.includes(sectionId)
        ? prev.filter((id) => id !== sectionId)
        : [...prev, sectionId]
    )
  }

  return (
    <aside className="ds-sidebar">
      {/* Logo */}
      <Link to="/" className="ds-sidebar__logo">
        <img
          src={logoLight}
          alt="Zisha Rental"
          className="ds-sidebar__logo-image"
        />
      </Link>

      {/* Back to app link */}
      <Link to="/" className="ds-sidebar__back">
        <Home size={18} />
        <span>Volver al inicio</span>
      </Link>

      {/* Title */}
      <div className="ds-sidebar__title">
        <LayoutGrid size={18} />
        <span>Design System</span>
      </div>

      {/* Navigation */}
      <nav className="ds-sidebar__nav">
        {sections.map((section) => {
          const Icon = section.icon
          const hasSubsections = section.subsections && section.subsections.length > 0
          const isExpanded = expandedSections.includes(section.id)
          const isActive = activeSection === section.id ||
            (section.subsections && section.subsections.some((sub) => sub.id === activeSection))

          return (
            <div key={section.id} className="ds-sidebar__section">
              <button
                type="button"
                className={`ds-sidebar__item ${isActive ? 'ds-sidebar__item--active' : ''}`}
                onClick={() => {
                  handleClick(section.id)
                  if (hasSubsections) {
                    toggleSection(section.id)
                  }
                }}
              >
                <Icon size={18} className="ds-sidebar__item-icon" />
                <span className="ds-sidebar__item-label">{section.label}</span>
                {hasSubsections && (
                  <ChevronRight
                    size={16}
                    className={`ds-sidebar__item-chevron ${isExpanded ? 'ds-sidebar__item-chevron--expanded' : ''}`}
                  />
                )}
              </button>

              {hasSubsections && isExpanded && (
                <div className="ds-sidebar__subsections">
                  {section.subsections.map((sub) => (
                    <button
                      key={sub.id}
                      type="button"
                      className={`ds-sidebar__subitem ${activeSection === sub.id ? 'ds-sidebar__subitem--active' : ''}`}
                      onClick={() => handleClick(sub.id)}
                    >
                      {sub.label}
                    </button>
                  ))}
                </div>
              )}
            </div>
          )
        })}
      </nav>
    </aside>
  )
}

export default DesignSystemSidebar
