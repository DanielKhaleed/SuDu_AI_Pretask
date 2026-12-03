import { describe, it, expect } from 'vitest';
import { mount } from '@vue/test-utils';
import OrderTable from '../src/components/OrderTable.vue';
//this is where i do the testing for the server, to see if my backend works. To ensure the value is being stored and is being displayed on the front end
const orders = [
  { id: 1, productName: 'Steel Bracket', quantity: 500, status: 'Pending', dueDate: '2030-01-10', priorityScore: 80 },
  { id: 2, productName: 'Valve V2', quantity: 40, status: 'In Progress', dueDate: '2030-02-01', priorityScore: 20 },
  { id: 3, productName: 'Panel CP-9', quantity: 15, status: 'Completed', dueDate: '2030-01-01', priorityScore: 0 },
];
//Where table is created 
describe('OrderTable', () => {
  it('renders one row per order with the required columns', () => {
    const wrapper = mount(OrderTable, { props: { orders } });

    const headers = wrapper.findAll('th').map((th) => th.text());
    expect(headers).toEqual(
      expect.arrayContaining(['Order ID', 'Product Name', 'Quantity', 'Status', 'Due Date'])
    );
    expect(wrapper.findAll('tbody tr')).toHaveLength(3);
    expect(wrapper.text()).toContain('Steel Bracket');
  });
  //if table empty
  it('shows an empty state when there are no orders', () => {
    const wrapper = mount(OrderTable, { props: { orders: [] } });
    expect(wrapper.text()).toContain('No orders yet.');
  });
  //to change status of product to in progress
  it('emits status-change when an action button is clicked', async () => {
    const wrapper = mount(OrderTable, { props: { orders } });

    await wrapper.get('button[aria-label^="Mark order 1"]').trigger('click');

    expect(wrapper.emitted('status-change')[0]).toEqual([{ id: 1, status: 'In Progress' }]);
  });

  it('offers no actions for completed orders', () => {
    const wrapper = mount(OrderTable, { props: { orders } });
    expect(wrapper.findAll('button[aria-label^="Mark order 3"]')).toHaveLength(0);
  });
});
