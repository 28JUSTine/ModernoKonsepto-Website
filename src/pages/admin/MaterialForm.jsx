import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import Field from '../../components/forms/Field'
import { ErrorMessage, Loading } from '../../components/Status'
import { useApi } from '../../hooks/useApi'
import { apiGet, apiPost, apiPut, mediaUrl } from '../../lib/api'

const EMPTY = {
  name: '',
  category_slug: '',
  selling_price: '',
  cost: '',
  stock_quantity: '',
  featured: false,
  image: '',
  profile_url: '',
  application: 'indoor',
  subcategory: '',
  shade: '',
  warehouse: '',
  internal_code: '',
  dimensions: '',
  features: [''],
  accessories: [{ name: '', size: '' }],
}

function numberOrNull(value) {
  if (value === '' || value == null) return null
  return Number(value)
}

function featureNames(features) {
  return (features || []).map((feature) => (typeof feature === 'string' ? feature : feature.name)).filter(Boolean)
}

export default function MaterialForm() {
  const { id } = useParams()
  const isNew = !id
  const navigate = useNavigate()
  const categories = useApi('/api/categories')
  const [form, setForm] = useState(EMPTY)
  const [loading, setLoading] = useState(!isNew)
  const [loadError, setLoadError] = useState(null)
  const [errors, setErrors] = useState({})
  const [formError, setFormError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    if (isNew) return
    apiGet(`/api/admin/materials/${id}`)
      .then((item) => {
        const features = featureNames(item.features)
        const accessories = (item.accessories || []).map((row) => ({ name: row.name || '', size: row.size || '' }))
        setForm({
          name: item.name,
          category_slug: item.category,
          selling_price: item.selling_price ?? '',
          cost: item.cost ?? '',
          stock_quantity: item.stock_quantity ?? '',
          featured: Boolean(item.featured),
          image: item.image || '',
          profile_url: item.profile_url || '',
          application: item.application || 'indoor',
          subcategory: item.subcategory || '',
          shade: item.shade || '',
          warehouse: item.warehouse || '',
          internal_code: item.internal_code || '',
          dimensions: item.dimensions || '',
          features: features.length ? features : [''],
          accessories: accessories.length ? accessories : [{ name: '', size: '' }],
        })
      })
      .catch(setLoadError)
      .finally(() => setLoading(false))
  }, [id, isNew])

  function update(name, value) {
    setForm((current) => ({ ...current, [name]: value }))
  }

  function changeFeature(index, value) {
    setForm((current) => {
      const features = current.features.slice()
      features[index] = value
      return { ...current, features }
    })
  }

  function changeAccessory(index, key, value) {
    setForm((current) => {
      const accessories = current.accessories.map((row, rowIndex) => (
        rowIndex === index ? { ...row, [key]: value } : row
      ))
      return { ...current, accessories }
    })
  }

  function validate() {
    const next = {}
    if (form.name.trim().length < 2) next.name = 'Please enter at least 2 characters.'
    if (!form.category_slug) next.category_slug = 'Choose a category.'
    if (form.selling_price === '' || Number.isNaN(Number(form.selling_price)) || Number(form.selling_price) < 0) {
      next.selling_price = 'Enter a selling price of 0 or more.'
    }
    if (form.cost !== '' && (Number.isNaN(Number(form.cost)) || Number(form.cost) < 0)) next.cost = 'Enter a cost of 0 or more, or leave it blank.'
    if (form.stock_quantity !== '' && (!Number.isInteger(Number(form.stock_quantity)) || Number(form.stock_quantity) < 0)) {
      next.stock_quantity = 'Enter a whole quantity of 0 or more, or leave it blank.'
    }
    if (form.accessories.some((row) => row.size.trim() && !row.name.trim())) {
      next.accessories = 'Enter a name for each accessory.'
    }
    return next
  }

  async function handleSubmit(event) {
    event.preventDefault()
    const nextErrors = validate()
    setErrors(nextErrors)
    setFormError('')
    if (Object.keys(nextErrors).length) return

    const body = {
      name: form.name.trim(),
      category_slug: form.category_slug,
      selling_price: Number(form.selling_price),
      cost: numberOrNull(form.cost),
      stock_quantity: numberOrNull(form.stock_quantity),
      featured: form.featured,
      image: form.image || null,
      profile_url: form.profile_url || null,
      application: form.application,
      subcategory: form.subcategory.trim(),
      shade: form.shade.trim(),
      warehouse: form.warehouse.trim(),
      internal_code: form.internal_code.trim(),
      dimensions: form.dimensions.trim(),
      features: form.features.map((feature) => feature.trim()).filter(Boolean),
      accessories: form.accessories
        .map((row) => ({ name: row.name.trim(), size: row.size.trim() }))
        .filter((row) => row.name),
    }
    setSubmitting(true)
    try {
      if (isNew) await apiPost('/api/admin/materials', body)
      else await apiPut(`/api/admin/materials/${id}`, body)
      navigate('/admin/materials')
    } catch (err) {
      setErrors(err.fieldErrors ?? {})
      setFormError(err.message || 'Please check the highlighted fields.')
    } finally {
      setSubmitting(false)
    }
  }

  if (categories.loading || loading) return <Loading />
  if (categories.error) return <ErrorMessage error={categories.error} />
  if (loadError) return <ErrorMessage error={loadError} />

  return (
    <form onSubmit={handleSubmit} className="grid max-w-3xl gap-5" noValidate>
      <Field label="Name" name="name" required error={errors.name}>
        <input id="name" className="input" value={form.name} onChange={(event) => update('name', event.target.value)} required />
      </Field>
      <Field label="Category" name="category_slug" required error={errors.category_slug}>
        <select id="category_slug" className="input" value={form.category_slug} onChange={(event) => update('category_slug', event.target.value)} required>
          <option value="">Choose a category</option>
          {categories.data.map((category) => (
            <option key={category.slug} value={category.slug}>{category.name}</option>
          ))}
        </select>
      </Field>
      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Subcategory" name="subcategory">
          <input id="subcategory" className="input" value={form.subcategory} onChange={(event) => update('subcategory', event.target.value)} />
        </Field>
        <Field label="Shade" name="shade">
          <input id="shade" className="input" value={form.shade} onChange={(event) => update('shade', event.target.value)} />
        </Field>
        <Field label="Warehouse" name="warehouse">
          <input id="warehouse" className="input" value={form.warehouse} onChange={(event) => update('warehouse', event.target.value)} />
        </Field>
        <Field label="Internal code" name="internal_code">
          <input id="internal_code" className="input" value={form.internal_code} onChange={(event) => update('internal_code', event.target.value)} />
        </Field>
        <Field label="Dimensions" name="dimensions">
          <input id="dimensions" className="input" value={form.dimensions} onChange={(event) => update('dimensions', event.target.value)} placeholder="2900 x 160 x 24mm" />
        </Field>
        <Field label="Use" name="application">
          <select id="application" className="input" value={form.application} onChange={(event) => update('application', event.target.value)}>
            <option value="indoor">Indoor</option>
            <option value="outdoor">Outdoor</option>
            <option value="both">Indoor and outdoor</option>
          </select>
        </Field>
      </div>

      <div>
        <p className="label">Product features</p>
        <div className="mt-2 grid gap-2">
          {form.features.map((feature, index) => (
            <div key={index} className="flex gap-2">
              <input
                className="input"
                value={feature}
                aria-label={`Feature ${index + 1}`}
                onChange={(event) => changeFeature(index, event.target.value)}
              />
              {form.features.length > 1 && (
                <button
                  type="button"
                  className="btn btn-outline"
                  onClick={() => update('features', form.features.filter((_, rowIndex) => rowIndex !== index))}
                >
                  Remove
                </button>
              )}
            </div>
          ))}
        </div>
        <button type="button" className="btn btn-outline mt-2" onClick={() => update('features', [...form.features, ''])}>
          Add feature
        </button>
      </div>

      <div>
        <p className="label">Accessories needed</p>
        <div className="mt-2 grid gap-2">
          {form.accessories.map((row, index) => (
            <div key={index} className="grid gap-2 sm:grid-cols-[1fr_1fr_auto]">
              <input
                className="input"
                value={row.name}
                placeholder="Name"
                aria-label={`Accessory ${index + 1} name`}
                onChange={(event) => changeAccessory(index, 'name', event.target.value)}
              />
              <input
                className="input"
                value={row.size}
                placeholder="Size"
                aria-label={`Accessory ${index + 1} size`}
                onChange={(event) => changeAccessory(index, 'size', event.target.value)}
              />
              <button
                type="button"
                className="btn btn-outline"
                onClick={() => update('accessories', form.accessories.filter((_, rowIndex) => rowIndex !== index))}
              >
                Remove
              </button>
            </div>
          ))}
        </div>
        {errors.accessories && <p className="mt-1 text-xs text-red-600">{errors.accessories}</p>}
        <button
          type="button"
          className="btn btn-outline mt-2"
          onClick={() => update('accessories', [...form.accessories, { name: '', size: '' }])}
        >
          Add accessory
        </button>
      </div>

      <div className="grid gap-5 sm:grid-cols-3">
        <Field label="Selling price" name="selling_price" required error={errors.selling_price}>
          <input id="selling_price" type="number" min="0" step="0.01" className="input" value={form.selling_price} onChange={(event) => update('selling_price', event.target.value)} required />
        </Field>
        <Field label="Cost (admins only)" name="cost" error={errors.cost}>
          <input id="cost" type="number" min="0" step="0.01" className="input" value={form.cost} onChange={(event) => update('cost', event.target.value)} />
        </Field>
        <Field label="Quantity" name="stock_quantity" error={errors.stock_quantity}>
          <input id="stock_quantity" type="number" min="0" step="1" className="input" value={form.stock_quantity} onChange={(event) => update('stock_quantity', event.target.value)} />
        </Field>
      </div>
      <p className="text-sm text-neutral-500">Buyers do not see the warehouse, the internal code, or the cost. Quantity is how many are on hand.</p>

      <ImageUpload label="Product photo" kind="photo" value={form.image} onChange={(value) => update('image', value)} />
      <ImageUpload label="Close-up drawing" kind="profile" value={form.profile_url} onChange={(value) => update('profile_url', value)} />

      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" checked={form.featured} onChange={(event) => update('featured', event.target.checked)} />
        Show on the home page featured list
      </label>
      {formError && <p className="text-sm text-red-600">{formError}</p>}
      <div className="flex flex-wrap gap-3">
        <button type="submit" className="btn btn-primary" disabled={submitting}>{submitting ? 'Saving…' : 'Save material'}</button>
        <Link to="/admin/materials" className="btn btn-outline">Cancel</Link>
      </div>
    </form>
  )
}

function ImageUpload({ label, kind, value, onChange }) {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  async function pick(event) {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return
    setBusy(true)
    setError('')
    try {
      const body = new FormData()
      body.append('file', file)
      body.append('kind', kind)
      const result = await apiPost('/api/admin/materials/images', body)
      onChange(result.url)
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <div>
      <p className="label">{label}</p>
      {value && <img src={mediaUrl(value)} alt="" className="mt-2 max-h-40 rounded-md border border-neutral-200 bg-white" />}
      <div className="mt-2 flex flex-wrap gap-3">
        <label className="btn btn-outline cursor-pointer">
          {busy ? 'Uploading…' : value ? 'Change image' : 'Upload image'}
          <input type="file" accept="image/png,image/jpeg,image/webp" className="sr-only" onChange={pick} disabled={busy} />
        </label>
        {value && (
          <button type="button" className="btn btn-outline" onClick={() => onChange('')}>Remove</button>
        )}
      </div>
      {error && <p className="mt-1 text-xs text-red-600">{error}</p>}
    </div>
  )
}
