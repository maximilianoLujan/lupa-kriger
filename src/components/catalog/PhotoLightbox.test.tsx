import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { PhotoLightbox } from './PhotoLightbox'

function setup(photos = ['/grande.jpg'], initialIndex?: number) {
  const onClose = vi.fn()
  const user = userEvent.setup()
  const view = render(<PhotoLightbox photos={photos} initialIndex={initialIndex} alt="Pastilla" onClose={onClose} />)
  const dialog = screen.getByRole('dialog', { name: 'Foto de Pastilla' })
  return { onClose, user, view, dialog }
}

describe('PhotoLightbox', () => {
  it('muestra la foto grande en un diálogo modal con el foco en Cerrar', () => {
    const { dialog } = setup()
    expect(dialog).toHaveAttribute('aria-modal', 'true')
    expect(within(dialog).getByRole('img', { name: 'Pastilla' })).toHaveAttribute('src', '/grande.jpg')
    expect(within(dialog).getByRole('button', { name: 'Cerrar' })).toHaveFocus()
  })

  it('se cierra con el botón, con Escape y tocando fuera de la imagen', async () => {
    const { onClose, user, dialog } = setup()

    await user.click(within(dialog).getByRole('button', { name: 'Cerrar' }))
    expect(onClose).toHaveBeenCalledTimes(1)

    await user.keyboard('{Escape}')
    expect(onClose).toHaveBeenCalledTimes(2)

    await user.click(dialog)
    expect(onClose).toHaveBeenCalledTimes(3)
  })

  it('tocar la imagen no la cierra', async () => {
    const { onClose, user, dialog } = setup()
    await user.click(within(dialog).getByRole('img', { name: 'Pastilla' }))
    expect(onClose).not.toHaveBeenCalled()
  })

  it('con una sola foto no hay flechas ni contador', () => {
    const { dialog } = setup()
    expect(within(dialog).queryByRole('button', { name: 'Foto siguiente' })).not.toBeInTheDocument()
    expect(within(dialog).queryByText('1 / 1')).not.toBeInTheDocument()
  })

  it('con varias fotos abre en la pedida y las flechas pasan de una a otra, dando la vuelta', async () => {
    const { user, dialog, onClose } = setup(['/1.jpg', '/2.jpg', '/3.jpg'], 1)
    const photo = () => within(dialog).getByRole('img', { name: 'Pastilla' })
    expect(photo()).toHaveAttribute('src', '/2.jpg')
    expect(within(dialog).getByText('2 / 3')).toBeInTheDocument()
    // Se muestra de a una: las otras no se cargan.
    expect(within(dialog).getAllByRole('img')).toHaveLength(1)

    await user.click(within(dialog).getByRole('button', { name: 'Foto siguiente' }))
    expect(photo()).toHaveAttribute('src', '/3.jpg')
    expect(within(dialog).getByText('3 / 3')).toBeInTheDocument()

    await user.click(within(dialog).getByRole('button', { name: 'Foto siguiente' }))
    expect(photo()).toHaveAttribute('src', '/1.jpg')

    await user.click(within(dialog).getByRole('button', { name: 'Foto anterior' }))
    expect(photo()).toHaveAttribute('src', '/3.jpg')
    // Las flechas no cierran el visor.
    expect(onClose).not.toHaveBeenCalled()
  })

  it('con varias fotos, ← y → del teclado pasan de una a otra', async () => {
    const { user, dialog } = setup(['/1.jpg', '/2.jpg', '/3.jpg'])
    const photo = () => within(dialog).getByRole('img', { name: 'Pastilla' })

    await user.keyboard('{ArrowRight}')
    expect(photo()).toHaveAttribute('src', '/2.jpg')
    expect(within(dialog).getByText('2 / 3')).toBeInTheDocument()

    await user.keyboard('{ArrowLeft}{ArrowLeft}')
    expect(photo()).toHaveAttribute('src', '/3.jpg')
  })

  it('bloquea el scroll de la página mientras está abierto y lo devuelve al cerrar', () => {
    const { view } = setup()
    expect(document.body.style.overflow).toBe('hidden')
    view.unmount()
    expect(document.body.style.overflow).toBe('')
  })
})
