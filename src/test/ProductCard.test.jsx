import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { ProductCard } from '../components/ProductCard';
import { formatINR } from '../utils/format';

describe('ProductCard & Formatting', () => {
  it('formats paise into INR currency', () => {
    expect(formatINR(4900)).toContain('49');
    expect(formatINR(12550)).toContain('125.50');
  });

  it('renders product details and triggers onAdd', () => {
    const onAdd = vi.fn();
    const product = {
      _id: 'prod-1',
      name: 'Fresh Red Tomatoes',
      unit: '500 g',
      mrpPaise: 4500,
      pricePaise: 3200,
      inStock: true,
      availableQuantity: 20,
    };

    render(
      <MemoryRouter>
        <ProductCard product={product} cartQty={0} onAdd={onAdd} onUpdateQty={vi.fn()} />
      </MemoryRouter>
    );

    expect(screen.getByText('Fresh Red Tomatoes')).toBeInTheDocument();
    expect(screen.getByText('500 g')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'ADD' }));
    expect(onAdd).toHaveBeenCalledWith('prod-1');
  });
});
