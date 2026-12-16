import { useState } from 'react'

import {
  Checkbox,
  Input,
  Label,
  RadioGroup,
  RadioGroupItem,
  Select,
  type SelectValue,
  TextArea,
} from '@infonomic/uikit/react'

import { DemoPanel } from '../demo-panel'
import styles from '../kit.module.css'

const EMAIL = /^[^@\s]+@[^@\s]+\.[^@\s]+$/

/** Whether the email field holds something other than an address. */
const isInvalidEmail = (email: string) => email !== '' && !EMAIL.test(email)

/** Text fields: plain, with help text, invalid with an error, and disabled. */
export function InputDemo() {
  const [name, setName] = useState('')
  const [username, setUsername] = useState('ada')
  const [email, setEmail] = useState('ada@example')
  const invalid = isInvalidEmail(email)

  return (
    <DemoPanel
      id="input"
      title="Input"
      description="The Input component: label, help and error text. The email field turns invalid until it holds an address."
    >
      <Input
        id="kit-name"
        name="name"
        label="Name"
        placeHolder="Ada Lovelace"
        value={name}
        onChange={(event) => setName(event.target.value)}
      />
      <Input
        id="kit-username"
        name="username"
        label="Username"
        helpText="Shown on your public profile."
        value={username}
        onChange={(event) => setUsername(event.target.value)}
      />
      <Input
        id="kit-email"
        name="email"
        type="email"
        label="Email"
        value={email}
        error={invalid}
        errorText={invalid ? 'Enter an address like ada@example.com.' : undefined}
        onChange={(event) => setEmail(event.target.value)}
      />
      <Input
        id="kit-company"
        name="company"
        label="Company"
        value="Analytical Engines Ltd"
        disabled
        readOnly
      />
    </DemoPanel>
  )
}

const LIMIT = 140

/** A bio with a character count. Past the limit, the field turns invalid. */
export function TextAreaDemo() {
  const [bio, setBio] = useState('Mathematician and writer, working on the Analytical Engine.')
  const tooLong = bio.length > LIMIT

  return (
    <DemoPanel
      id="text-area"
      title="Text area"
      description={`A text area with a running count. It turns invalid past ${LIMIT} characters.`}
    >
      <TextArea
        id="kit-bio"
        name="bio"
        label="Bio"
        rows={4}
        value={bio}
        helpText={`${bio.length} / ${LIMIT}`}
        error={tooLong}
        errorText={tooLong ? `Keep it to ${LIMIT} characters.` : undefined}
        onChange={(event) => setBio(event.target.value)}
      />
    </DemoPanel>
  )
}

const toppings = [
  { value: 'cheese', label: 'Cheese' },
  { value: 'olives', label: 'Olives' },
  { value: 'basil', label: 'Basil' },
] as const

/** A checkbox, a disabled one, and a group with a parent "all" checkbox. */
export function CheckboxDemo() {
  const [newsletter, setNewsletter] = useState(true)
  const [picked, setPicked] = useState<string[]>(['cheese'])
  const all = picked.length === toppings.length
  const some = picked.length > 0 && !all

  const toggle = (value: string, checked: boolean) =>
    setPicked((current) =>
      checked
        ? toppings.map((t) => t.value).filter((v) => v === value || current.includes(v))
        : current.filter((v) => v !== value)
    )

  return (
    <DemoPanel
      id="checkbox"
      title="Checkbox"
      description="Checkbox states. The parent box is indeterminate while some toppings are ticked."
    >
      <Checkbox
        id="kit-newsletter"
        name="newsletter"
        label="Send me the newsletter"
        checked={newsletter}
        onCheckedChange={(checked) => setNewsletter(checked === true)}
      />
      <Checkbox id="kit-locked" name="locked" label="Disabled" checked disabled />
      <fieldset className={styles.fieldset}>
        <legend>Toppings</legend>
        <Checkbox
          id="kit-toppings-all"
          name="toppings-all"
          label="All toppings"
          checked={all}
          indeterminate={some}
          onCheckedChange={(checked) =>
            setPicked(checked === true ? toppings.map((t) => t.value) : [])
          }
        />
        <div className={styles.nested}>
          {toppings.map((topping) => (
            <Checkbox
              key={topping.value}
              id={`kit-topping-${topping.value}`}
              name="toppings"
              label={topping.label}
              checked={picked.includes(topping.value)}
              onCheckedChange={(checked) => toggle(topping.value, checked === true)}
            />
          ))}
        </div>
      </fieldset>
    </DemoPanel>
  )
}

const plans = [
  { id: 'kit-plan-hobby', value: 'hobby', label: 'Hobby' },
  { id: 'kit-plan-team', value: 'team', label: 'Team' },
  { id: 'kit-plan-enterprise', value: 'enterprise', label: 'Enterprise (contact us)' },
] as const

/** A radio group with one disabled option. Arrow keys move and pick. */
export function RadioGroupDemo() {
  const [plan, setPlan] = useState('team')
  return (
    <DemoPanel
      id="radio-group"
      title="Radio group"
      description="Roving focus: arrow keys move and pick. The last option is disabled."
    >
      <fieldset className={styles.fieldset}>
        <legend>Plan</legend>
        <RadioGroup
          name="plan"
          value={plan}
          onValueChange={(value) => setPlan(String(value))}
          aria-label="Plan"
        >
          {plans.map((each) => (
            <RadioGroupItem
              key={each.id}
              id={each.id}
              value={each.value}
              label={each.label}
              disabled={each.value === 'enterprise'}
            />
          ))}
        </RadioGroup>
      </fieldset>
    </DemoPanel>
  )
}

const fruits: SelectValue[] = [
  { value: 'apple', label: 'Apple' },
  { value: 'banana', label: 'Banana' },
  { value: 'cherry', label: 'Cherry' },
  { value: 'elderberry', label: 'Elderberry' },
]

/** A fruit picker on the Select component. */
export function SelectDemo() {
  const [fruit, setFruit] = useState<string | null>(null)
  return (
    <DemoPanel
      id="select"
      title="Select"
      description="Typeahead, arrow keys, and the popup aligned over the trigger."
    >
      <div className={styles.field}>
        <Label id="kit-fruit-label" htmlFor="kit-fruit" label="Fruit" />
        <Select
          id="kit-fruit"
          name="fruit"
          ariaLabel="Fruit"
          items={fruits}
          placeholder="Pick a fruit"
          variant="outlined"
          intent="noeffect"
          size="sm"
          value={fruit}
          onValueChange={(value) => setFruit(value)}
          helpText={fruit === null ? 'Nothing picked yet.' : `Picked: ${fruit}`}
        />
      </div>
    </DemoPanel>
  )
}
