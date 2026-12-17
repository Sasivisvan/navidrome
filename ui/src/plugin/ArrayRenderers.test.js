import { describe, it, expect } from 'vitest'
import Ajv from 'ajv'
import { Actions, coreReducer } from '@jsonforms/core'
import { arrayErrors } from './ArrayRenderers'

const coreState = (schema, data, validationMode = 'ValidateAndShow') => {
  const ajv = new Ajv({ allErrors: true, verbose: true, jsonPointers: true })
  const state = coreReducer(
    undefined,
    Actions.init(data, schema, undefined, { ajv }),
  )
  return coreReducer(state, Actions.setValidationMode(validationMode))
}

const arraySchema = (items) => ({
  type: 'object',
  properties: { items: { type: 'array', maxItems: 2, items } },
})

describe('arrayErrors', () => {
  it('lists an error on the array itself once', () => {
    const schema = arraySchema({
      type: 'object',
      properties: { name: { type: 'string' } },
    })
    const core = coreState(schema, { items: [{}, {}, {}] })

    expect(arrayErrors(core, 'items', schema.properties.items)).toBe(
      'should NOT have more than 2 items',
    )
  })

  it('keeps one line per item error after the array error', () => {
    const schema = arraySchema({
      type: 'object',
      properties: { name: { type: 'string' } },
      required: ['name'],
    })
    const core = coreState(schema, { items: [{}, {}, {}] })

    expect(
      arrayErrors(core, 'items', schema.properties.items).split('\n'),
    ).toEqual([
      'should NOT have more than 2 items',
      "should have required property 'name'",
      "should have required property 'name'",
      "should have required property 'name'",
    ])
  })

  it('shows nothing when validation errors are hidden', () => {
    const schema = arraySchema({ type: 'object' })
    const core = coreState(schema, { items: [{}, {}, {}] }, 'ValidateAndHide')

    expect(arrayErrors(core, 'items', schema.properties.items)).toBe('')
  })
})
