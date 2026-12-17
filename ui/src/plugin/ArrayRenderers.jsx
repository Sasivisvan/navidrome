import React from 'react'
import { errorsAt, formatErrorMessage } from '@jsonforms/core'
import {
  areEqual,
  ctxDispatchToArrayControlProps,
  ctxToArrayLayoutProps,
  withJsonFormsContext,
} from '@jsonforms/react'
import {
  materialArrayControlTester,
  materialArrayLayoutTester,
} from '@jsonforms/material-renderers'
import { MaterialArrayControlRenderer } from '@jsonforms/material-renderers/lib/complex/MaterialArrayControlRenderer'
import { MaterialArrayLayoutRenderer } from '@jsonforms/material-renderers/lib/layouts/MaterialArrayLayoutRenderer'

// JSON Forms 2.5 builds an array's error text from the errors at the array's
// path plus the errors whose path starts with it, so an error on the array
// itself (such as maxItems) is listed twice. Count only errors below the
// array as child errors, as JSON Forms 3 does.
export const arrayErrors = (core, path, schema) => {
  const errors = core.validationMode === 'ValidateAndHide' ? [] : core.errors
  const own = errorsAt(path, schema, (p) => p === path)(errors)
  const children = errorsAt(path, schema, (p) => p.startsWith(`${path}.`))(
    errors,
  )
  const ownText = formatErrorMessage([...new Set(own.map((e) => e.message))])
  const childText = formatErrorMessage(children.map((e) => e.message))
  return [ownText, childText].filter((text) => text.length > 0).join('\n')
}

const withArrayProps = (Component) => {
  const Memoized = React.memo(Component, areEqual)
  const WithArrayProps = ({ ctx, props }) => {
    const arrayProps = ctxToArrayLayoutProps(ctx, props)
    const errors = arrayErrors(ctx.core, arrayProps.path, arrayProps.schema)
    return (
      <Memoized
        {...arrayProps}
        {...ctxDispatchToArrayControlProps(ctx.dispatch)}
        errors={errors}
      />
    )
  }
  return withJsonFormsContext(WithArrayProps)
}

export const ArrayControlRenderer = {
  tester: materialArrayControlTester,
  renderer: withArrayProps(MaterialArrayControlRenderer),
}

export const ArrayLayoutRenderer = {
  tester: materialArrayLayoutTester,
  renderer: withArrayProps(MaterialArrayLayoutRenderer),
}
