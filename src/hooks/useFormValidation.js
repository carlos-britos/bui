import { useState } from 'react'

export function useFormValidation(rules) {
  const [errors, setErrors] = useState({})

  const validateField = (field, value) => {
    const rule = rules[field]
    if (!rule) return null
    if (rule.required && !value) return rule.message || `${field} es obligatorio`
    if (rule.validate) return rule.validate(value)
    return null
  }

  const validateAll = (values) => {
    const newErrors = {}
    let hasErrors = false
    Object.keys(rules).forEach((field) => {
      const error = validateField(field, values[field])
      if (error) {
        newErrors[field] = error
        hasErrors = true
      }
    })
    setErrors(newErrors)
    return { hasErrors, errors: newErrors }
  }

  const clearError = (field) => {
    setErrors((prev) => {
      const { [field]: _, ...rest } = prev
      return rest
    })
  }

  return { errors, setErrors, validateAll, clearError, validateField }
}
