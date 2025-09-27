"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.paymentsService = exports.productsService = exports.layoutsService = void 0;
const supabase_1 = require("../lib/supabase");
const uuid_1 = require("uuid");
class LayoutService {
    async getAll() {
        try {
            const { data, error } = await supabase_1.supabase
                .from('layouts')
                .select('*')
                .eq('is_enabled', true)
                .order('display_order', { ascending: true });
            if (error) {
                console.error('Error fetching layouts:', error);
                // Return default layouts if database fails
                return this.getDefaultLayouts();
            }
            console.log("DATA LAYOUTS", data);
            return data || [];
        }
        catch (error) {
            console.error('Layout service error:', error);
            return this.getDefaultLayouts();
        }
    }
    async getById(id) {
        try {
            const { data, error } = await supabase_1.supabase
                .from('layouts')
                .select('*')
                .eq('id', id)
                .single();
            if (error) {
                console.error('Error fetching layout by ID:', error);
                return null;
            }
            return data;
        }
        catch (error) {
            console.error('Layout service error:', error);
            return null;
        }
    }
    async create(layout) {
        try {
            const newLayout = {
                id: (0, uuid_1.v4)(),
                ...layout,
                created_at: new Date().toISOString(),
                updated_at: new Date().toISOString()
            };
            const { data, error } = await supabase_1.supabase
                .from('layouts')
                .insert([newLayout])
                .select()
                .single();
            if (error) {
                console.error('Error creating layout:', error);
                return null;
            }
            return data;
        }
        catch (error) {
            console.error('Layout service error:', error);
            return null;
        }
    }
    async update(id, updates) {
        try {
            const { data, error } = await supabase_1.supabase
                .from('layouts')
                .update({
                ...updates,
                updated_at: new Date().toISOString()
            })
                .eq('id', id)
                .select()
                .single();
            if (error) {
                console.error('Error updating layout:', error);
                return null;
            }
            return data;
        }
        catch (error) {
            console.error('Layout service error:', error);
            return null;
        }
    }
    async delete(id) {
        try {
            const { error } = await supabase_1.supabase
                .from('layouts')
                .delete()
                .eq('id', id);
            if (error) {
                console.error('Error deleting layout:', error);
                return false;
            }
            return true;
        }
        catch (error) {
            console.error('Layout service error:', error);
            return false;
        }
    }
    getDefaultLayouts() {
        const now = new Date().toISOString();
        return [
            {
                id: 'strip3',
                name: '3-photo strip',
                price: 5.0,
                shots: 3,
                description: 'Classic 3-photo strip layout',
                is_enabled: true,
                display_order: 1,
                created_at: now,
                updated_at: now
            },
            {
                id: 'strip4',
                name: '4-photo strip',
                price: 6.0,
                shots: 4,
                description: 'Extended 4-photo strip layout',
                is_enabled: true,
                display_order: 2,
                created_at: now,
                updated_at: now
            }
        ];
    }
}
class ProductService {
    async getAll() {
        try {
            const { data, error } = await supabase_1.supabase
                .from('products')
                .select('*')
                .eq('is_enabled', true)
                .order('display_order', { ascending: true });
            if (error) {
                console.error('Error fetching products:', error);
                return this.getDefaultProducts();
            }
            return data || [];
        }
        catch (error) {
            console.error('Product service error:', error);
            return this.getDefaultProducts();
        }
    }
    async getById(id) {
        try {
            const { data, error } = await supabase_1.supabase
                .from('products')
                .select('*')
                .eq('id', id)
                .single();
            if (error) {
                console.error('Error fetching product by ID:', error);
                return null;
            }
            return data;
        }
        catch (error) {
            console.error('Product service error:', error);
            return null;
        }
    }
    async create(product) {
        try {
            const newProduct = {
                id: (0, uuid_1.v4)(),
                ...product,
                created_at: new Date().toISOString(),
                updated_at: new Date().toISOString()
            };
            const { data, error } = await supabase_1.supabase
                .from('products')
                .insert([newProduct])
                .select()
                .single();
            if (error) {
                console.error('Error creating product:', error);
                return null;
            }
            return data;
        }
        catch (error) {
            console.error('Product service error:', error);
            return null;
        }
    }
    getDefaultProducts() {
        const now = new Date().toISOString();
        return [
            {
                id: 'digital',
                name: 'Digital Photos',
                price: 0,
                description: 'Digital copies sent to email',
                category: 'digital',
                is_enabled: true,
                display_order: 1,
                created_at: now,
                updated_at: now
            },
            {
                id: 'print',
                name: 'Physical Prints',
                price: 5,
                description: 'High-quality printed photos',
                category: 'print',
                is_enabled: true,
                display_order: 2,
                created_at: now,
                updated_at: now
            }
        ];
    }
}
class PaymentService {
    async create(paymentData) {
        try {
            const payment = {
                id: (0, uuid_1.v4)(),
                session_id: paymentData.session_id,
                amount: paymentData.amount,
                currency: paymentData.currency || 'USD',
                payment_method: paymentData.payment_method,
                status: 'pending',
                transaction_id: `txn_${Date.now()}`,
                metadata: paymentData.metadata || {}
            };
            const { data, error } = await supabase_1.supabase
                .from('payments')
                .insert([payment])
                .select()
                .single();
            if (error) {
                console.error('Error creating payment:', error);
                return { success: false, error: error.message };
            }
            return { success: true, id: data.id };
        }
        catch (error) {
            console.error('Payment service error:', error);
            return { success: false, error: 'Payment creation failed' };
        }
    }
    async updateStatus(id, status, transactionId, providerData) {
        try {
            const updates = {
                status,
                updated_at: new Date().toISOString()
            };
            if (transactionId) {
                updates.transaction_id = transactionId;
            }
            if (providerData) {
                updates.provider_data = providerData;
            }
            if (status === 'completed') {
                updates.completed_at = new Date().toISOString();
            }
            const { error } = await supabase_1.supabase
                .from('payments')
                .update(updates)
                .eq('id', id);
            if (error) {
                console.error('Error updating payment status:', error);
                return false;
            }
            return true;
        }
        catch (error) {
            console.error('Payment service error:', error);
            return false;
        }
    }
    async getById(id) {
        try {
            const { data, error } = await supabase_1.supabase
                .from('payments')
                .select('*')
                .eq('id', id)
                .single();
            if (error) {
                console.error('Error fetching payment:', error);
                return null;
            }
            return data;
        }
        catch (error) {
            console.error('Payment service error:', error);
            return null;
        }
    }
    async getBySession(sessionId) {
        try {
            const { data, error } = await supabase_1.supabase
                .from('payments')
                .select('*')
                .eq('session_id', sessionId)
                .order('created_at', { ascending: false });
            if (error) {
                console.error('Error fetching session payments:', error);
                return [];
            }
            return data || [];
        }
        catch (error) {
            console.error('Payment service error:', error);
            return [];
        }
    }
}
// Export service instances
exports.layoutsService = new LayoutService();
exports.productsService = new ProductService();
exports.paymentsService = new PaymentService();
