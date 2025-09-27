"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.testConnection = exports.supabase = void 0;
const supabase_js_1 = require("@supabase/supabase-js");
const config_1 = __importDefault(require("../config"));
// Create Supabase client
exports.supabase = (0, supabase_js_1.createClient)(config_1.default.supabase.url, config_1.default.supabase.serviceRoleKey, // Use service role for backend operations
{
    auth: {
        autoRefreshToken: false,
        persistSession: false
    }
});
// Helper function to check Supabase connection
const testConnection = async () => {
    try {
        const { data, error } = await exports.supabase
            .from('photos')
            .select('count')
            .limit(1);
        return !error;
    }
    catch (error) {
        console.error('Supabase connection test failed:', error);
        return false;
    }
};
exports.testConnection = testConnection;
exports.default = exports.supabase;
