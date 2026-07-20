import { useState, useEffect, useMemo } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useSearchParams } from 'react-router-dom';
import {
  Utensils, ShoppingBag, Bike, Search, Bell, Clock, Printer,
  MoreHorizontal, Plus, Minus, Trash2, Play, XCircle, CheckCircle,
  PlusCircle, ShoppingCart, Send, Phone, Save, History, RefreshCw
} from 'lucide-react';

import { useAuth } from '../../hooks/useAuth';
import { useBranchStore } from '../../stores/branchStore';
import { useRealtimeStore } from '../../stores/realtimeStore';
import { ordersApi } from '../../api/orders';
import { branchesApi } from '../../api/branches';
import { posApi } from '../../api/pos';
import { formatCurrency } from '../../utils/format';
import type { CreateOrderRequest, Order, PaymentCollectionType, OrderPriority } from '../../types/api';

import type {
  PosProduct,
  PosCartItem,
  PosTable,
  PosCustomer,
  PosPickupOrder,
  RestaurantOrderType,
  RestaurantOrderSource
} from '../../types/pos';

// Style constants matching user guidelines
const CSS_STYLES = `
  .pos-container {
    display: flex;
    flex-direction: column;
    height: 100vh;
    font-family: 'Inter', system-ui, -apple-system, sans-serif;
    background-color: #F1F5F9;
    color: #1E293B;
    overflow: hidden;
  }

  /* Top bar styling */
  .pos-topbar {
    height: 60px;
    background-color: #0A1D39; /* Dark Navy Bar */
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 0 20px;
    color: #FFFFFF;
    flex-shrink: 0;
    box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
    z-index: 10;
  }
  .pos-logo-container {
    display: flex;
    align-items: center;
    gap: 8px;
  }
  .pos-logo-text {
    font-size: 20px;
    font-weight: 800;
    letter-spacing: -0.5px;
  }
  .pos-logo-accent {
    color: #FF5722; /* Orange Action Color */
  }
  .pos-branch-selector {
    background-color: rgba(255, 255, 255, 0.1);
    border: 1px solid rgba(255, 255, 255, 0.2);
    color: #FFFFFF;
    padding: 6px 12px;
    border-radius: 20px;
    font-size: 13px;
    font-weight: 600;
    cursor: pointer;
    outline: none;
    transition: all 0.2s ease;
  }
  .pos-branch-selector:hover {
    background-color: rgba(255, 255, 255, 0.15);
  }
  .pos-topbar-actions {
    display: flex;
    align-items: center;
    gap: 12px;
  }
  .pos-topbar-btn {
    display: flex;
    align-items: center;
    gap: 6px;
    background: transparent;
    border: none;
    color: #94A8C9;
    font-size: 13px;
    font-weight: 500;
    padding: 8px 12px;
    border-radius: 8px;
    cursor: pointer;
    transition: all 0.2s ease;
  }
  .pos-topbar-btn:hover {
    color: #FFFFFF;
    background-color: rgba(255, 255, 255, 0.08);
  }
  .pos-topbar-btn.active {
    color: #FFFFFF;
    background-color: rgba(255, 255, 255, 0.12);
  }
  .pos-user-profile {
    display: flex;
    align-items: center;
    gap: 8px;
    border-left: 1px solid rgba(255, 255, 255, 0.15);
    padding-left: 16px;
    margin-left: 8px;
  }
  .pos-avatar {
    width: 32px;
    height: 32px;
    border-radius: 50%;
    background-color: #FF5722;
    color: #FFFFFF;
    display: flex;
    align-items: center;
    justify-content: center;
    font-weight: 700;
    font-size: 13px;
  }
  .pos-user-info {
    text-align: left;
  }
  .pos-username {
    font-size: 13px;
    font-weight: 600;
    color: #FFFFFF;
  }
  .pos-role {
    font-size: 10px;
    color: #FF8A65;
  }

  /* Horizontal Tabs bar styling */
  .pos-tabs-bar {
    display: flex;
    background-color: #FFFFFF;
    border-bottom: 1px solid #E2E8F0;
    padding: 6px 20px 0;
    gap: 8px;
    flex-shrink: 0;
  }
  .pos-tab {
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 12px 24px;
    border-radius: 12px 12px 0 0;
    font-size: 14px;
    font-weight: 700;
    color: #64748B;
    background-color: #F8FAFC;
    border: 1px solid #E2E8F0;
    border-bottom: none;
    cursor: pointer;
    transition: all 0.15s ease;
    margin-bottom: -1px;
  }
  .pos-tab:hover {
    color: #1E293B;
    background-color: #F1F5F9;
  }
  .pos-tab.active {
    color: #FFFFFF;
    background-color: #FF5722; /* Orange Action Color */
    border-color: #FF5722;
    box-shadow: 0 -4px 10px rgba(255, 87, 34, 0.15);
  }
  .pos-tab-desc {
    font-size: 10px;
    font-weight: 400;
    opacity: 0.85;
    margin-top: 1px;
  }

  /* Main Workspace Layout */
  .pos-workspace {
    display: flex;
    flex: 1;
    overflow: hidden;
  }

  /* Left, Middle and Right Columns */
  .pos-column {
    display: flex;
    flex-direction: column;
    height: 100%;
    overflow: hidden;
    background-color: #FFFFFF;
    border-right: 1px solid #E2E8F0;
  }
  
  /* Left panel for lists/tables */
  .pos-column-left {
    width: 25%;
    min-width: 280px;
    max-width: 360px;
    background-color: #F8FAFC;
  }
  
  /* Middle panel for product grid */
  .pos-column-middle {
    flex: 1;
    background-color: #FFFFFF;
  }
  
  /* Right panel for active cart/bill details */
  .pos-column-right {
    width: 32%;
    min-width: 340px;
    max-width: 440px;
    background-color: #FFFFFF;
    border-right: none;
  }

  /* Header of columns */
  .column-header {
    height: 52px;
    padding: 0 16px;
    border-bottom: 1px solid #E2E8F0;
    display: flex;
    align-items: center;
    justify-content: space-between;
    font-weight: 700;
    font-size: 15px;
    color: #1E293B;
    flex-shrink: 0;
    background-color: #FFFFFF;
  }
  
  /* Left Panel: Table Grid Seating styling */
  .table-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(80px, 1fr));
    gap: 10px;
    padding: 16px;
    overflow-y: auto;
    flex: 1;
  }
  .table-card {
    background-color: #FFFFFF;
    border: 2px solid #E2E8F0;
    border-radius: 12px;
    padding: 10px;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: space-between;
    height: 90px;
    cursor: pointer;
    transition: all 0.2s ease;
  }
  .table-card:hover {
    transform: translateY(-2px);
    box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.05);
  }
  .table-card.empty {
    border-color: #10B981; /* Green border */
  }
  .table-card.empty:hover {
    background-color: #ECFDF5;
  }
  .table-card.occupied {
    border-color: #F97316; /* Orange border */
  }
  .table-card.occupied:hover {
    background-color: #FFF7ED;
  }
  .table-card.bill-pending {
    border-color: #EF4444; /* Red border */
  }
  .table-card.bill-pending:hover {
    background-color: #FEF2F2;
  }
  .table-card.reserved {
    border-color: #94A3B8; /* Gray border */
  }
  .table-card.reserved:hover {
    background-color: #F8FAFC;
  }
  .table-card.selected {
    background-color: #FFF3F0 !important;
    border-color: #FF5722 !important;
    box-shadow: 0 0 0 2px rgba(255, 87, 34, 0.2);
  }
  .table-name {
    font-size: 13px;
    font-weight: 700;
    color: #1E293B;
  }
  .table-badge {
    font-size: 9px;
    font-weight: 700;
    padding: 2px 6px;
    border-radius: 10px;
    margin-top: 4px;
  }
  .table-badge.empty { background-color: #D1FAE5; color: #065F46; }
  .table-badge.occupied { background-color: #FFEDD5; color: #9A3412; }
  .table-badge.bill-pending { background-color: #FEE2E2; color: #991B1B; }
  .table-badge.reserved { background-color: #F1F5F9; color: #475569; }
  .table-time {
    font-size: 10px;
    color: #64748B;
    margin-top: 4px;
  }

  /* Table plan legends styling */
  .table-legends {
    display: flex;
    flex-wrap: wrap;
    gap: 12px;
    padding: 12px 16px;
    border-top: 1px solid #E2E8F0;
    background-color: #FFFFFF;
    font-size: 11px;
    font-weight: 600;
    color: #64748B;
  }
  .legend-item {
    display: flex;
    align-items: center;
    gap: 5px;
  }
  .legend-dot {
    width: 8px;
    height: 8px;
    border-radius: 50%;
  }

  /* Left Panel: Delivery status lists styling */
  .delivery-list-container {
    display: flex;
    flex-direction: column;
    flex: 1;
    overflow: hidden;
  }
  .new-delivery-btn {
    margin: 12px;
    background-color: #0A1D39;
    color: #FFFFFF;
    padding: 12px;
    border-radius: 10px;
    font-weight: 700;
    font-size: 13px;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
    cursor: pointer;
    transition: all 0.2s ease;
  }
  .new-delivery-btn:hover {
    background-color: #112F5C;
  }
  .delivery-groups {
    flex: 1;
    overflow-y: auto;
    padding: 0 12px 12px;
    display: flex;
    flex-direction: column;
    gap: 16px;
  }
  .delivery-group-title {
    font-size: 11px;
    font-weight: 800;
    text-transform: uppercase;
    color: #64748B;
    margin-bottom: 6px;
    letter-spacing: 0.5px;
    display: flex;
    align-items: center;
    justify-content: space-between;
  }
  .delivery-group-count {
    background-color: #E2E8F0;
    color: #475569;
    padding: 1px 6px;
    border-radius: 9999px;
    font-size: 10px;
  }
  .delivery-card {
    background-color: #FFFFFF;
    border: 1px solid #E2E8F0;
    border-radius: 10px;
    padding: 10px 12px;
    cursor: pointer;
    transition: all 0.15s ease;
    display: flex;
    flex-direction: column;
    gap: 6px;
  }
  .delivery-card:hover {
    border-color: #CBD5E1;
    transform: translateY(-1px);
    box-shadow: 0 2px 4px rgba(0,0,0,0.04);
  }
  .delivery-card.selected {
    border-color: #FF5722;
    background-color: #FFF8F6;
    box-shadow: 0 0 0 1px #FF5722;
  }
  .delivery-card-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
  }
  .delivery-code {
    font-size: 12px;
    font-weight: 700;
    color: #FF5722;
  }
  .delivery-time-badge {
    font-size: 10px;
    color: #64748B;
    display: flex;
    align-items: center;
    gap: 3px;
  }
  .delivery-customer {
    font-size: 12.5px;
    font-weight: 700;
    color: #1E293B;
  }
  .delivery-address {
    font-size: 11px;
    color: #64748B;
    overflow: hidden;
    text-overflow: ellipsis;
    display: -webkit-box;
    -webkit-line-clamp: 1;
    -webkit-box-orient: vertical;
  }
  .delivery-card-footer {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-top: 2px;
    border-top: 1px dashed #E2E8F0;
    padding-top: 6px;
  }
  .delivery-price {
    font-size: 12px;
    font-weight: 700;
    color: #0F172A;
  }
  .delivery-source-badge {
    font-size: 9px;
    font-weight: 700;
    padding: 1px 6px;
    border-radius: 4px;
    background-color: #F1F5F9;
    color: #475569;
  }

  /* Left Panel: Gel-Al styling */
  .pickup-left-container {
    padding: 16px;
    display: flex;
    flex-direction: column;
    gap: 14px;
    height: 100%;
    overflow-y: auto;
  }
  .recent-customer-card {
    background-color: #FFFFFF;
    border: 1px solid #E2E8F0;
    border-radius: 10px;
    padding: 10px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    cursor: pointer;
    transition: all 0.15s ease;
  }
  .recent-customer-card:hover {
    border-color: #FF5722;
    background-color: #FFFBF9;
  }
  .recent-avatar {
    width: 28px;
    height: 28px;
    border-radius: 50%;
    background-color: #E2E8F0;
    color: #475569;
    display: flex;
    align-items: center;
    justify-content: center;
    font-weight: 700;
    font-size: 11px;
  }
  .time-select-grid {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: 6px;
  }
  .time-select-btn {
    border: 1px solid #D2D6DC;
    padding: 8px 4px;
    border-radius: 8px;
    font-size: 11px;
    font-weight: 600;
    text-align: center;
    background-color: #FFFFFF;
    color: #475569;
    cursor: pointer;
    transition: all 0.15s ease;
  }
  .time-select-btn:hover {
    border-color: #FF5722;
    color: #FF5722;
  }
  .time-select-btn.active {
    background-color: #FFF3F0;
    border-color: #FF5722;
    color: #FF5722;
  }

  /* Middle Panel: Categories & Product List */
  .middle-search-bar {
    padding: 12px 16px;
    border-bottom: 1px solid #E2E8F0;
    display: flex;
    gap: 10px;
    align-items: center;
  }
  .pos-search-input-wrapper {
    position: relative;
    flex: 1;
  }
  .pos-search-icon {
    position: absolute;
    left: 12px;
    top: 50%;
    transform: translateY(-50%);
    color: #94A3B8;
  }
  .pos-search-input {
    width: 100%;
    height: 38px;
    padding-left: 38px;
    padding-right: 12px;
    border: 1.5px solid #CBD5E1;
    border-radius: 10px;
    font-size: 13.5px;
    outline: none;
    transition: border-color 0.2s ease;
  }
  .pos-search-input:focus {
    border-color: #FF5722;
  }
  .fav-btn {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 38px;
    height: 38px;
    border: 1.5px solid #CBD5E1;
    border-radius: 10px;
    color: #64748B;
    background-color: #FFFFFF;
    cursor: pointer;
    transition: all 0.2s ease;
  }
  .fav-btn:hover, .fav-btn.active {
    border-color: #FF5722;
    color: #FF5722;
    background-color: #FFF8F6;
  }
  .category-tabs {
    display: flex;
    gap: 6px;
    padding: 10px 16px;
    border-bottom: 1px solid #E2E8F0;
    overflow-x: auto;
    background-color: #F8FAFC;
  }
  .category-tab {
    padding: 6px 12px;
    border-radius: 8px;
    background-color: #FFFFFF;
    border: 1px solid #E2E8F0;
    font-size: 12.5px;
    font-weight: 600;
    color: #475569;
    white-space: nowrap;
    cursor: pointer;
    display: flex;
    align-items: center;
    gap: 4px;
    transition: all 0.15s ease;
  }
  .category-tab:hover {
    border-color: #FF5722;
    color: #FF5722;
  }
  .category-tab.active {
    background-color: #0A1D39;
    color: #FFFFFF;
    border-color: #0A1D39;
  }

  .products-grid-container {
    flex: 1;
    overflow-y: auto;
    padding: 16px;
  }
  .products-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(130px, 1fr));
    gap: 12px;
  }
  .product-card {
    background-color: #FFFFFF;
    border: 1px solid #E2E8F0;
    border-radius: 12px;
    overflow: hidden;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    height: 200px;
    transition: all 0.2s ease;
  }
  .product-card:hover {
    transform: translateY(-2px);
    box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.05);
    border-color: #CBD5E1;
  }
  .product-img-wrapper {
    width: 100%;
    height: 90px;
    background-color: #F1F5F9;
    position: relative;
    overflow: hidden;
  }
  .product-img {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }
  .product-details {
    padding: 8px;
    display: flex;
    flex-direction: column;
    flex: 1;
    justify-content: space-between;
  }
  .product-title {
    font-size: 12px;
    font-weight: 700;
    color: #1E293B;
    line-height: 1.3;
    overflow: hidden;
    text-overflow: ellipsis;
    display: -webkit-box;
    -webkit-line-clamp: 2;
    -webkit-box-orient: vertical;
  }
  .product-price-row {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-top: auto;
    padding-top: 6px;
  }
  .product-price {
    font-size: 13px;
    font-weight: 700;
    color: #FF5722;
  }
  .product-add-btn {
    width: 26px;
    height: 26px;
    border-radius: 6px;
    background-color: #FF5722;
    color: #FFFFFF;
    display: flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    transition: background-color 0.15s ease;
  }
  .product-add-btn:hover {
    background-color: #E64A19;
  }

  /* Right Panel: Active Basket styling */
  .basket-container {
    display: flex;
    flex-direction: column;
    height: 100%;
  }
  .basket-items {
    flex: 1;
    overflow-y: auto;
    padding: 12px 16px;
    display: flex;
    flex-direction: column;
    gap: 10px;
    border-bottom: 1px solid #E2E8F0;
  }
  .cart-item-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 10px;
    padding-bottom: 10px;
    border-bottom: 1px solid #F1F5F9;
  }
  .cart-item-info {
    flex: 1;
  }
  .cart-item-name {
    font-size: 12.5px;
    font-weight: 700;
    color: #1E293B;
  }
  .cart-item-note-input {
    font-size: 11px;
    color: #64748B;
    border: none;
    border-bottom: 1px dashed #D2D6DC;
    background: transparent;
    width: 100%;
    outline: none;
    padding: 2px 0;
    margin-top: 2px;
  }
  .cart-item-note-input:focus {
    border-bottom-color: #FF5722;
    color: #1E293B;
  }
  .cart-qty-control {
    display: flex;
    align-items: center;
    background-color: #F1F5F9;
    border-radius: 6px;
    overflow: hidden;
    flex-shrink: 0;
  }
  .cart-qty-btn {
    width: 24px;
    height: 24px;
    display: flex;
    align-items: center;
    justify-content: center;
    color: #475569;
    cursor: pointer;
    font-size: 12px;
  }
  .cart-qty-btn:hover {
    background-color: #E2E8F0;
  }
  .cart-qty-val {
    width: 24px;
    text-align: center;
    font-size: 12px;
    font-weight: 700;
    color: #0F172A;
  }
  .cart-price {
    font-size: 12.5px;
    font-weight: 700;
    color: #1E293B;
    width: 60px;
    text-align: right;
    flex-shrink: 0;
  }
  .cart-item-delete {
    color: #94A3B8;
    cursor: pointer;
    transition: color 0.15s ease;
    flex-shrink: 0;
  }
  .cart-item-delete:hover {
    color: #EF4444;
  }

  .basket-details-area {
    padding: 16px;
    background-color: #F8FAFC;
    border-bottom: 1px solid #E2E8F0;
    display: flex;
    flex-direction: column;
    gap: 12px;
    max-height: 220px;
    overflow-y: auto;
  }
  .totals-row {
    display: flex;
    justify-content: space-between;
    font-size: 12.5px;
    color: #64748B;
  }
  .totals-row.grand-total {
    font-size: 16px;
    font-weight: 800;
    color: #FF5722;
    border-top: 1px solid #E2E8F0;
    padding-top: 8px;
    margin-top: 4px;
  }
  .step-bar {
    display: flex;
    justify-content: space-between;
    padding: 12px 16px;
    border-bottom: 1px solid #E2E8F0;
    background-color: #F8FAFC;
    font-size: 11px;
    font-weight: 700;
    color: #64748B;
  }
  .step-item {
    display: flex;
    align-items: center;
    gap: 4px;
  }
  .step-item.active {
    color: #FF5722;
  }
  .step-num {
    width: 16px;
    height: 16px;
    border-radius: 50%;
    background-color: #E2E8F0;
    color: #475569;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 9px;
  }
  .step-item.active .step-num {
    background-color: #FF5722;
    color: #FFFFFF;
  }

  .basket-actions {
    padding: 16px;
    display: flex;
    flex-direction: column;
    gap: 8px;
  }
  .basket-action-btn-row {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 8px;
  }
  
  .pos-badge-source {
    background-color: #E0F2FE;
    color: #0369A1;
    font-size: 10px;
    font-weight: 700;
    padding: 2px 6px;
    border-radius: 4px;
  }
  .pos-badge-source.yemeksepeti { background-color: #FEE2E2; color: #B91C1C; }
  .pos-badge-source.trendyol { background-color: #FFEDD5; color: #C2410C; }
  .pos-badge-source.getir { background-color: #F5F3FF; color: #6D28D9; }

  /* ─── History Tab Styles ─── */
  .history-container {
    flex: 1;
    overflow: hidden;
    display: flex;
    flex-direction: column;
    background-color: #F1F5F9;
  }
  .history-header {
    background-color: #FFFFFF;
    border-bottom: 1px solid #E2E8F0;
    padding: 16px 24px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 16px;
    flex-shrink: 0;
  }
  .history-title {
    font-size: 18px;
    font-weight: 800;
    color: #0A1D39;
    display: flex;
    align-items: center;
    gap: 8px;
  }
  .history-filters {
    display: flex;
    align-items: center;
    gap: 10px;
    flex: 1;
    justify-content: flex-end;
  }
  .history-search-wrap {
    position: relative;
    width: 260px;
  }
  .history-search-icon {
    position: absolute;
    left: 11px;
    top: 50%;
    transform: translateY(-50%);
    color: #94A3B8;
  }
  .history-search-input {
    width: 100%;
    height: 36px;
    padding-left: 35px;
    padding-right: 12px;
    border: 1.5px solid #CBD5E1;
    border-radius: 8px;
    font-size: 13px;
    outline: none;
    transition: border-color 0.2s;
    background: #F8FAFC;
  }
  .history-search-input:focus {
    border-color: #FF5722;
    background: #FFFFFF;
  }
  .history-status-filter {
    height: 36px;
    padding: 0 12px;
    border: 1.5px solid #CBD5E1;
    border-radius: 8px;
    font-size: 13px;
    font-weight: 600;
    color: #334155;
    background: #F8FAFC;
    outline: none;
    cursor: pointer;
    transition: border-color 0.2s;
  }
  .history-status-filter:focus {
    border-color: #FF5722;
  }
  .history-refresh-btn {
    height: 36px;
    width: 36px;
    border: 1.5px solid #CBD5E1;
    border-radius: 8px;
    background: #F8FAFC;
    color: #64748B;
    display: flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    transition: all 0.2s;
  }
  .history-refresh-btn:hover {
    border-color: #FF5722;
    color: #FF5722;
    background: #FFF8F6;
  }
  .history-stats-row {
    display: flex;
    gap: 12px;
    padding: 14px 24px;
    background-color: #FFFFFF;
    border-bottom: 1px solid #E2E8F0;
    flex-shrink: 0;
  }
  .history-stat-pill {
    display: flex;
    align-items: center;
    gap: 6px;
    padding: 6px 14px;
    border-radius: 20px;
    font-size: 12px;
    font-weight: 700;
    cursor: pointer;
    transition: all 0.15s;
  }
  .history-stat-pill.all { background: #F1F5F9; color: #334155; border: 1.5px solid #CBD5E1; }
  .history-stat-pill.all.active { background: #0A1D39; color: #FFFFFF; border-color: #0A1D39; }
  .history-stat-pill.created { background: #EFF6FF; color: #1D4ED8; border: 1.5px solid #BFDBFE; }
  .history-stat-pill.created.active { background: #1D4ED8; color: #FFFFFF; border-color: #1D4ED8; }
  .history-stat-pill.ready { background: #ECFDF5; color: #065F46; border: 1.5px solid #A7F3D0; }
  .history-stat-pill.ready.active { background: #065F46; color: #FFFFFF; border-color: #065F46; }
  .history-stat-pill.delivered { background: #F0FDF4; color: #15803D; border: 1.5px solid #86EFAC; }
  .history-stat-pill.delivered.active { background: #15803D; color: #FFFFFF; border-color: #15803D; }
  .history-stat-pill.cancelled { background: #FEF2F2; color: #B91C1C; border: 1.5px solid #FECACA; }
  .history-stat-pill.cancelled.active { background: #B91C1C; color: #FFFFFF; border-color: #B91C1C; }
  .history-table-wrap {
    flex: 1;
    overflow-y: auto;
    padding: 16px 24px 24px;
  }
  .history-table {
    width: 100%;
    border-collapse: separate;
    border-spacing: 0;
    background: #FFFFFF;
    border-radius: 12px;
    overflow: hidden;
    box-shadow: 0 1px 3px rgba(0,0,0,0.06);
  }
  .history-table thead tr {
    background-color: #F8FAFC;
  }
  .history-table th {
    padding: 12px 16px;
    text-align: left;
    font-size: 11px;
    font-weight: 700;
    color: #64748B;
    text-transform: uppercase;
    letter-spacing: 0.5px;
    border-bottom: 1px solid #E2E8F0;
  }
  .history-table td {
    padding: 14px 16px;
    font-size: 13px;
    color: #334155;
    border-bottom: 1px solid #F1F5F9;
    vertical-align: middle;
  }
  .history-table tbody tr:last-child td {
    border-bottom: none;
  }
  .history-table tbody tr:hover td {
    background-color: #FAFBFC;
  }
  .history-status-badge {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    padding: 3px 10px;
    border-radius: 20px;
    font-size: 11px;
    font-weight: 700;
  }
  .history-status-badge.CREATED { background: #EFF6FF; color: #1D4ED8; }
  .history-status-badge.READY_FOR_DISPATCH { background: #ECFDF5; color: #065F46; }
  .history-status-badge.ASSIGNED { background: #FFF7ED; color: #C2410C; }
  .history-status-badge.PICKED_UP { background: #F5F3FF; color: #6D28D9; }
  .history-status-badge.DELIVERED { background: #F0FDF4; color: #15803D; }
  .history-status-badge.CANCELLED { background: #FEF2F2; color: #B91C1C; }
  .history-status-badge.FAILED { background: #FEF2F2; color: #991B1B; }
  .history-empty {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    padding: 60px 20px;
    color: #94A3B8;
    gap: 12px;
  }
  .history-empty-icon {
    font-size: 48px;
  }
  .history-empty-title {
    font-size: 16px;
    font-weight: 700;
    color: #64748B;
  }
  .history-empty-sub {
    font-size: 13px;
    color: #94A3B8;
    text-align: center;
  }
`;

export default function RestaurantPosPage() {
  const queryClient = useQueryClient();
  const [searchParams] = useSearchParams();

  // --- Active Tab State ---
  const [activeTab, setActiveTab] = useState<RestaurantOrderType>('DELIVERY');

  // --- History Tab State ---
  const [historySearch, setHistorySearch] = useState<string>('');
  const [historyActivePill, setHistoryActivePill] = useState<string>('all');

  // --- Global / Auth State ---
  const { user } = useAuth();
  const { activeBranchId, setActiveBranchId } = useBranchStore();
  const { notifications } = useRealtimeStore();

  // --- Product/Menu State ---
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [showFavoritesOnly, setShowFavoritesOnly] = useState<boolean>(false);

  // --- Salon / Masa State ---
  const [tables, setTables] = useState<PosTable[]>([]);
  const [selectedTableId, setSelectedTableId] = useState<string | null>(null);
  const [activeTableRegion, setActiveTableRegion] = useState<string>('Zemin Kat');

  // --- Gel-Al State ---
  const [pickupOrders, setPickupOrders] = useState<PosPickupOrder[]>([]);
  const [pickupForm, setPickupForm] = useState({
    customerName: '',
    customerPhone: '',
    takeawayPerson: '',
    notes: '',
    prepTime: 20,
    status: 'PREPARING',
    paymentType: 'Kasa / Nakit',
    discount: 0
  });

  // --- Paket Servis Active Order State ---
  // If editing an existing order, selectedDeliveryId will hold its backend ID
  const [selectedDeliveryId, setSelectedDeliveryId] = useState<Order['id'] | null>(() => searchParams.get('orderId'));
  const [isCreatingNewDelivery, setIsCreatingNewDelivery] = useState<boolean>(() => searchParams.get('mode') === 'new');
  const [deliveryStep, setDeliveryStep] = useState<number>(1);
  const [deliverySource, setDeliverySource] = useState<RestaurantOrderSource>('PHONE');
  
  // Delivery form states
  const [deliveryForm, setDeliveryForm] = useState({
    customerName: '',
    customerPhone: '',
    deliveryAddress: '',
    deliveryRegionId: 'Bölge 2',
    deliveryNote: '',
    prepTime: 35,
    deliveryFee: 25,
    discount: 0,
    paymentType: 'PAID_ONLINE'
  });

  // --- Active Cart State (Local build for current order) ---
  const [cart, setCart] = useState<PosCartItem[]>([]);

  // --- Fetch branches ---
  const { data: branches = [] } = useQuery({
    queryKey: ['branches', 'my'],
    queryFn: () => branchesApi.getMyBranches(),
    enabled: !!user
  });

  // --- Fetch Delivery Orders from Backend ---
  const { data: backendOrdersData, refetch: refetchBackendOrders } = useQuery({
    queryKey: ['orders', 'list', activeBranchId],
    queryFn: () => ordersApi.getAll({ branchId: activeBranchId || undefined, page: 0, size: 100 }),
    enabled: !!activeBranchId
  });

  const backendOrders = useMemo(() => backendOrdersData?.content || [], [backendOrdersData?.content]);

  const { data: categories = [] } = useQuery({
    queryKey: ['pos', 'categories', activeBranchId],
    queryFn: () => posApi.getCategories(activeBranchId || undefined),
    enabled: !!activeBranchId
  });

  const { data: products = [] } = useQuery({
    queryKey: ['pos', 'products', activeBranchId],
    queryFn: () => posApi.getProducts(activeBranchId || undefined),
    enabled: !!activeBranchId
  });

  const { data: customers = [] } = useQuery({
    queryKey: ['pos', 'customers', activeBranchId],
    queryFn: () => posApi.getCustomers(activeBranchId || undefined),
    enabled: !!activeBranchId
  });

  const { data: backendTables = [] } = useQuery({
    queryKey: ['pos', 'tables', activeBranchId],
    queryFn: () => posApi.getTables(activeBranchId || undefined),
    enabled: !!activeBranchId
  });

  const { data: backendPickupOrders = [] } = useQuery({
    queryKey: ['pos', 'pickup-orders', activeBranchId],
    queryFn: () => posApi.getPickupOrders(activeBranchId || undefined),
    enabled: !!activeBranchId
  });

  const currentTables = tables.length > 0 ? tables : backendTables;
  const currentPickupOrders = pickupOrders.length > 0 ? pickupOrders : backendPickupOrders;

  const updateTablesMutation = useMutation({
    mutationFn: (nextTables: PosTable[]) => posApi.updateTables(activeBranchId || undefined, nextTables),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['pos', 'tables', activeBranchId] })
  });

  const updatePickupOrdersMutation = useMutation({
    mutationFn: (nextPickupOrders: PosPickupOrder[]) => posApi.updatePickupOrders(activeBranchId || undefined, nextPickupOrders),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['pos', 'pickup-orders', activeBranchId] })
  });

  // Refetch orders when notification arrives
  useEffect(() => {
    if (activeBranchId) {
      refetchBackendOrders();
    }
  }, [notifications, activeBranchId, refetchBackendOrders]);

  // Sync right-panel cart & fields when an existing backend order is selected
  useEffect(() => {
    if (activeTab === 'DELIVERY' && selectedDeliveryId) {
      const order = backendOrders.find(o => o.id === selectedDeliveryId);
      if (order) {
        void order;
        // Cart state
        // Re-construct basket items based on total amount
        void [
          {
            productId: 'manual',
            productName: 'Sipariş Paketi',
            quantity: 1,
            unitPrice: order.orderAmount,
            totalPrice: order.orderAmount,
            note: order.notes || undefined
          }
        ];
      }
    }
  }, [selectedDeliveryId, backendOrders, activeTab]);

  // --- Calculations ---
  const cartSubtotal = useMemo(() => {
    return cart.reduce((sum, item) => sum + item.totalPrice, 0);
  }, [cart]);

  const discountAmount = useMemo(() => {
    if (activeTab === 'DELIVERY') return deliveryForm.discount;
    if (activeTab === 'PICKUP') return pickupForm.discount || 0;
    return 0;
  }, [activeTab, deliveryForm.discount, pickupForm]);

  const serviceFee = useMemo(() => {
    if (activeTab === 'TABLE') {
      return Math.round(cartSubtotal * 0.1); // %10 service fee for table
    }
    return 0;
  }, [activeTab, cartSubtotal]);

  const deliveryFee = useMemo(() => {
    if (activeTab === 'DELIVERY') return deliveryForm.deliveryFee;
    return 0;
  }, [activeTab, deliveryForm.deliveryFee]);

  const cartGrandTotal = useMemo(() => {
    const total = cartSubtotal - discountAmount + serviceFee + deliveryFee;
    return total > 0 ? total : 0;
  }, [cartSubtotal, discountAmount, serviceFee, deliveryFee]);

  // --- Mutate actions ---
  const createOrderMutation = useMutation({
    mutationFn: (data: CreateOrderRequest) => ordersApi.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['orders'] });
      refetchBackendOrders();
      setIsCreatingNewDelivery(false);
      setSelectedDeliveryId(null);
      setCart([]);
      alert('Paket Servis siparişi başarıyla oluşturuldu ve hazırlığa gönderildi.');
    },
    onError: (err: unknown) => {
      const errMsg = (err as { backendMessage?: string })?.backendMessage || 'Sipariş oluşturulamadı.';
      alert(errMsg);
    }
  });

  const submitDispatchMutation = useMutation({
    mutationFn: (id: Order['id']) => ordersApi.submitForDispatch(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['orders'] });
      refetchBackendOrders();
      alert('Sipariş başarıyla Teslimata Sunuldu (Dispatch listesine gönderildi).');
    },
    onError: (err: unknown) => {
      const errMsg = (err as { backendMessage?: string })?.backendMessage || 'Sipariş teslimata sunulamadı.';
      alert(errMsg);
    }
  });

  const cancelOrderMutation = useMutation({
    mutationFn: ({ id, reason }: { id: Order['id']; reason: string }) => ordersApi.cancel(id, reason),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['orders'] });
      refetchBackendOrders();
      setSelectedDeliveryId(null);
      setCart([]);
      alert('Sipariş başarıyla iptal edildi.');
    },
    onError: (err: unknown) => {
      const errMsg = (err as { backendMessage?: string })?.backendMessage || 'Sipariş iptal edilemedi.';
      alert(errMsg);
    }
  });

  // --- Handlers & Helpers ---
  const handleCategorySelect = (catId: string) => {
    setSelectedCategory(catId);
  };

  const handleProductAdd = (product: PosProduct) => {
    setCart(prev => {
      const existing = prev.find(item => item.productId === product.id);
      if (existing) {
        return prev.map(item =>
          item.productId === product.id
            ? { ...item, quantity: item.quantity + 1, totalPrice: (item.quantity + 1) * item.unitPrice }
            : item
        );
      } else {
        return [...prev, {
          productId: product.id,
          productName: product.name,
          quantity: 1,
          unitPrice: product.price,
          totalPrice: product.price,
          note: ''
        }];
      }
    });
  };

  const handleCartQtyChange = (productId: string, delta: number) => {
    setCart(prev => {
      return prev.map(item => {
        if (item.productId === productId) {
          const newQty = item.quantity + delta;
          if (newQty <= 0) return null;
          return {
            ...item,
            quantity: newQty,
            totalPrice: newQty * item.unitPrice
          };
        }
        return item;
      }).filter(Boolean) as PosCartItem[];
    });
  };

  const handleCartItemDelete = (productId: string) => {
    setCart(prev => prev.filter(item => item.productId !== productId));
  };

  const handleCartItemNoteChange = (productId: string, note: string) => {
    setCart(prev => prev.map(item =>
      item.productId === productId ? { ...item, note } : item
    ));
  };

  const handleClearCart = () => {
    if (window.confirm('Sepeti temizlemek istediğinize emin misiniz?')) {
      setCart([]);
    }
  };

  // --- Salon / Masa Handlers ---
  const handleTableSelect = (tableId: string) => {
    setSelectedTableId(tableId);
    const table = currentTables.find(t => t.id === tableId);
    if (table && table.items) {
      setCart(table.items);
    } else {
      setCart([]);
    }
  };

  const handleSaveTableOrder = () => {
    if (!selectedTableId) return;
    const nextTables: PosTable[] = currentTables.map(t => {
      if (t.id === selectedTableId) {
        return {
          ...t,
          status: cart.length > 0 ? 'OCCUPIED' : 'EMPTY',
          activeCustomerCount: cart.length > 0 ? (t.activeCustomerCount || 2) : undefined,
          startTime: cart.length > 0 ? (t.startTime || new Date().toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' })) : undefined,
          items: cart
        };
      }
      return t;
    });
    setTables(nextTables);
    updateTablesMutation.mutate(nextTables);
    alert(`${selectedTableId} siparişleri mutfağa iletildi ve kaydedildi.`);
  };

  const handleCloseTable = () => {
    if (!selectedTableId) return;
    if (window.confirm(`${selectedTableId} hesabını kapatıp ödemeyi tamamlamak istiyor musunuz?`)) {
      const nextTables: PosTable[] = currentTables.map(t => {
        if (t.id === selectedTableId) {
          return {
            ...t,
            status: 'EMPTY',
            activeCustomerCount: undefined,
            startTime: undefined,
            items: []
          };
        }
        return t;
      });
      setTables(nextTables);
      updateTablesMutation.mutate(nextTables);
      setCart([]);
      setSelectedTableId(null);
    }
  };

  const handleTableStatusToggle = () => {
    if (!selectedTableId) return;
    const nextTables: PosTable[] = currentTables.map(t => {
      if (t.id === selectedTableId) {
        const nextStatusMap: Record<string, 'EMPTY' | 'OCCUPIED' | 'BILL_PENDING' | 'RESERVED'> = {
          EMPTY: 'OCCUPIED',
          OCCUPIED: 'BILL_PENDING',
          BILL_PENDING: 'RESERVED',
          RESERVED: 'EMPTY'
        };
        const nextStatus = nextStatusMap[t.status];
        return {
          ...t,
          status: nextStatus,
          activeCustomerCount: nextStatus === 'OCCUPIED' || nextStatus === 'BILL_PENDING' ? 3 : undefined,
          startTime: nextStatus === 'OCCUPIED' || nextStatus === 'BILL_PENDING' ? '19:00' : undefined,
          items: nextStatus === 'OCCUPIED' || nextStatus === 'BILL_PENDING' ? cart : []
        };
      }
      return t;
    });
    setTables(nextTables);
    updateTablesMutation.mutate(nextTables);
  };

  // --- Gel-Al Handlers ---
  const handleNewPickupOrder = () => {
    if (!pickupForm.customerName || !pickupForm.customerPhone) {
      alert('Lütfen Müşteri Adı ve Telefon bilgilerini doldurun!');
      return;
    }
    if (cart.length === 0) {
      alert('Sepetiniz boş! Lütfen ürün ekleyin.');
      return;
    }

    const newOrder: PosPickupOrder = {
      id: `GA-${Math.floor(1000 + Math.random() * 9000)}`,
      customerName: pickupForm.customerName,
      customerPhone: pickupForm.customerPhone,
      takeawayPerson: pickupForm.takeawayPerson || pickupForm.customerName,
      items: cart,
      notes: pickupForm.notes,
      prepTimeMinutes: pickupForm.prepTime,
      pickupCode: Math.floor(1000 + Math.random() * 9000).toString(),
      status: pickupForm.status as PosPickupOrder['status'],
      paymentType: pickupForm.paymentType,
      createdAt: new Date().toISOString(),
      subtotal: cartSubtotal,
      discount: discountAmount,
      total: cartGrandTotal
    };

    const nextPickupOrders = [newOrder, ...currentPickupOrders];
    setPickupOrders(nextPickupOrders);
    updatePickupOrdersMutation.mutate(nextPickupOrders);
    setCart([]);
    setPickupForm({
      customerName: '',
      customerPhone: '',
      takeawayPerson: '',
      notes: '',
      prepTime: 20,
      status: 'PREPARING',
      paymentType: 'Kasa / Nakit',
      discount: 0
    });
    alert('Gel-Al siparişi başarıyla oluşturuldu.');
  };

  const handleSelectRecentCustomer = (cust: PosCustomer) => {
    setPickupForm(prev => ({
      ...prev,
      customerName: cust.name,
      customerPhone: cust.phone
    }));
  };

  // --- Paket Servis Handlers ---
  const handleNewDeliveryClick = () => {
    setSelectedDeliveryId(null);
    setIsCreatingNewDelivery(true);
    setCart([]);
    setDeliveryStep(1);
    setDeliveryForm({
      customerName: '',
      customerPhone: '',
      deliveryAddress: '',
      deliveryRegionId: 'Bölge 2',
      deliveryNote: '',
      prepTime: 35,
      deliveryFee: 25,
      discount: 0,
      paymentType: 'PAID_ONLINE'
    });
  };

  const handleDeliveryCustomerSelect = (cust: PosCustomer) => {
    setDeliveryForm(prev => ({
      ...prev,
      customerName: cust.name,
      customerPhone: cust.phone,
      deliveryAddress: cust.address || '',
      deliveryRegionId: cust.region || 'Bölge 2'
    }));
  };

  const handleDeliverySubmit = () => {
    if (!deliveryForm.customerName || !deliveryForm.customerPhone || !deliveryForm.deliveryAddress) {
      alert('Lütfen Müşteri Adı, Telefonu ve Açık Adres alanlarını doldurun!');
      return;
    }
    if (cart.length === 0) {
      alert('Sipariş sepeti boş! Lütfen menüden ürün seçin.');
      return;
    }

    if (!activeBranchId) {
      alert('Şube seçili değil.');
      return;
    }

    // Format cart details inside the order notes
    const formattedNotes = `
[POS Sipariş İçeriği]
${cart.map(item => `${item.quantity}x ${item.productName} (${item.note || 'Not yok'})`).join('\n')}

Müşteri Notu: ${deliveryForm.deliveryNote || 'Yok'}
    `.trim();

    if (!activeBranchId) {
      alert('Sipariş oluşturmak için şube seçin.');
      return;
    }

    const payload: CreateOrderRequest = {
      branchId: activeBranchId,
      orderCode: `PS-${Math.floor(10000 + Math.random() * 90000)}`,
      customerName: deliveryForm.customerName,
      customerPhone: deliveryForm.customerPhone,
      customerAddress: deliveryForm.deliveryAddress,
      orderAmount: cartSubtotal,
      deliveryFee: deliveryFee,
      paymentCollectionType: deliveryForm.paymentType as PaymentCollectionType,
      priority: 'NORMAL' as OrderPriority,
      notes: formattedNotes
    };

    createOrderMutation.mutate(payload);
  };

  const handleDeliverySubmitForDispatch = (orderId: Order['id']) => {
    submitDispatchMutation.mutate(orderId);
  };

  const handleDeliveryCancel = (orderId: Order['id']) => {
    const reason = window.prompt('Lütfen sipariş iptal gerekçesini girin:', 'Müşteri siparişi iptal etti.');
    if (reason !== null) {
      cancelOrderMutation.mutate({ id: orderId, reason });
    }
  };

  // --- Filtered Products ---
  const filteredProducts = useMemo(() => {
    return products.filter(p => {
      const matchCategory = selectedCategory === 'all' || p.categoryId === selectedCategory;
      const matchSearch = p.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          p.description?.toLowerCase().includes(searchQuery.toLowerCase());
      const matchFav = !showFavoritesOnly || p.isFavorite;
      return matchCategory && matchSearch && matchFav;
    });
  }, [products, selectedCategory, searchQuery, showFavoritesOnly]);

  // --- Grouped Delivery Orders for Left List ---
  const deliveryOrdersGrouped = useMemo(() => {
    const groups = {
      newOrders: [] as typeof backendOrders,
      preparing: [] as typeof backendOrders,
      ready: [] as typeof backendOrders,
      delivered: [] as typeof backendOrders,
      cancelled: [] as typeof backendOrders
    };

    backendOrders.forEach(o => {
      if (o.status === 'CREATED') {
        groups.newOrders.push(o);
      } else if (o.status === 'READY_FOR_DISPATCH') {
        groups.ready.push(o);
      } else if (o.status === 'DELIVERED') {
        groups.delivered.push(o);
      } else if (o.status === 'CANCELLED' || o.status === 'FAILED') {
        groups.cancelled.push(o);
      }
    });

    return groups;
  }, [backendOrders]);

  // --- History Tab Computed Values ---
  const historyFilteredOrders = useMemo(() => {
    return backendOrders.filter(o => {
      const matchStatus = historyActivePill === 'all' ||
        (historyActivePill === 'created' && o.status === 'CREATED') ||
        (historyActivePill === 'ready' && o.status === 'READY_FOR_DISPATCH') ||
        (historyActivePill === 'delivered' && o.status === 'DELIVERED') ||
        (historyActivePill === 'cancelled' && (o.status === 'CANCELLED' || o.status === 'FAILED'));
      const q = historySearch.toLowerCase();
      const matchSearch = !q ||
        o.customerName?.toLowerCase().includes(q) ||
        o.customerPhone?.toLowerCase().includes(q) ||
        o.orderCode?.toLowerCase().includes(q) ||
        o.customerAddress?.toLowerCase().includes(q);
      return matchStatus && matchSearch;
    });
  }, [backendOrders, historyActivePill, historySearch]);

  const historyCounts = useMemo(() => ({
    all: backendOrders.length,
    created: backendOrders.filter(o => o.status === 'CREATED').length,
    ready: backendOrders.filter(o => o.status === 'READY_FOR_DISPATCH').length,
    delivered: backendOrders.filter(o => o.status === 'DELIVERED').length,
    cancelled: backendOrders.filter(o => o.status === 'CANCELLED' || o.status === 'FAILED').length,
  }), [backendOrders]);

  const getStatusLabel = (s: string) => {
    switch(s) {
      case 'CREATED': return 'Hazırlanıyor';
      case 'READY_FOR_DISPATCH': return 'Teslimata Hazır';
      case 'ASSIGNED': return 'Kurye Atandı';
      case 'PICKED_UP': return 'Yolda';
      case 'DELIVERED': return 'Teslim Edildi';
      case 'CANCELLED': return 'İptal Edildi';
      case 'FAILED': return 'Başarısız';
      default: return s;
    }
  };

  return (
    <div className="pos-container">
      <style>{CSS_STYLES}</style>

      {/* ─── Topbar ─── */}
      <header className="pos-topbar">
        <div className="pos-logo-container">
          <span className="pos-logo-text">
            <span className="pos-logo-accent">ivedi</span> pos
          </span>
          
          {/* Branch Switcher Dropdown */}
          <div style={{ marginLeft: 20 }}>
            <select
              className="pos-branch-selector"
              value={activeBranchId || ''}
              onChange={(e) => setActiveBranchId(e.target.value)}
            >
              {branches.map(b => (
                <option key={b.id} value={b.id} style={{ color: '#000' }}>
                  📍 {b.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="pos-topbar-actions">
          <button className="pos-topbar-btn">
            <Search size={16} /> Ara
          </button>
          
          <button className="pos-topbar-btn active" style={{ position: 'relative' }}>
            <Bell size={16} /> Bildirimler
            <span style={{
              position: 'absolute', top: 2, right: 2,
              backgroundColor: '#EF4444', color: '#fff',
              fontSize: '9px', fontWeight: 'bold', padding: '1px 5px',
              borderRadius: '50%', border: '1px solid #0A1D39'
            }}>3</span>
          </button>

          <button
            className={`pos-topbar-btn ${activeTab === 'HISTORY' ? 'active' : ''}`}
            onClick={() => setActiveTab('HISTORY')}
          >
            <History size={16} /> Geçmiş
          </button>

          <button className="pos-topbar-btn">
            <Printer size={16} /> Yazdır
          </button>

          <button className="pos-topbar-btn">
            <MoreHorizontal size={16} /> Diğer
          </button>

          <div className="pos-user-profile">
            <div className="pos-avatar">
              {user?.fullName?.slice(0,2).toUpperCase() || 'R'}
            </div>
            <div className="pos-user-info">
              <div className="pos-username">{user?.fullName || 'Kasiyer'}</div>
              <div className="pos-role">Restoran Çalışanı</div>
            </div>
          </div>
        </div>
      </header>

      {/* ─── Horizontal Tabs ─── */}
      <div className="pos-tabs-bar">
        <button
          className={`pos-tab ${activeTab === 'TABLE' ? 'active' : ''}`}
          onClick={() => { setActiveTab('TABLE'); setSelectedTableId(null); setCart([]); }}
        >
          <Utensils size={18} />
          <div style={{ textAlign: 'left' }}>
            <div>Salon / Masa</div>
            <div className="pos-tab-desc">Masa Servisi</div>
          </div>
        </button>

        <button
          className={`pos-tab ${activeTab === 'PICKUP' ? 'active' : ''}`}
          onClick={() => { setActiveTab('PICKUP'); setCart([]); }}
        >
          <ShoppingBag size={18} />
          <div style={{ textAlign: 'left' }}>
            <div>Gel-Al</div>
            <div className="pos-tab-desc">Müşteri Gelip Alacak</div>
          </div>
        </button>

        <button
          className={`pos-tab ${activeTab === 'DELIVERY' ? 'active' : ''}`}
          onClick={() => { setActiveTab('DELIVERY'); setSelectedDeliveryId(null); setIsCreatingNewDelivery(false); setCart([]); }}
        >
          <Bike size={18} />
          <div style={{ textAlign: 'left' }}>
            <div>Paket Servis</div>
            <div className="pos-tab-desc">Kurye ile Teslimat</div>
          </div>
        </button>

        <button
          className={`pos-tab ${activeTab === 'HISTORY' ? 'active' : ''}`}
          onClick={() => setActiveTab('HISTORY')}
          style={{ marginLeft: 'auto' }}
        >
          <History size={18} />
          <div style={{ textAlign: 'left' }}>
            <div>Geçmiş</div>
            <div className="pos-tab-desc">Sipariş Geçmişi</div>
          </div>
        </button>
      </div>

      {/* ─── History Tab Full-Screen Content ─── */}
      {activeTab === 'HISTORY' && (
        <div className="history-container">
          {/* Sub-header inside history */}
          <div className="history-header">
            <div className="history-title">
              <History size={20} color="#FF5722" />
              Sipariş Geçmişi
              <span style={{
                fontSize: '12px', fontWeight: 500, color: '#64748B',
                background: '#F1F5F9', padding: '2px 10px',
                borderRadius: '12px', marginLeft: 4
              }}>
                {historyCounts.all} sipariş
              </span>
            </div>
            <div className="history-filters">
              <div className="history-search-wrap">
                <Search size={14} className="history-search-icon" style={{ position: 'absolute', left: 11, top: '50%', transform: 'translateY(-50%)', color: '#94A3B8' }} />
                <input
                  type="text"
                  className="history-search-input"
                  placeholder="Müşteri, telefon veya sipariş kodu ara..."
                  value={historySearch}
                  onChange={e => setHistorySearch(e.target.value)}
                />
              </div>
              <button
                className="history-refresh-btn"
                onClick={() => refetchBackendOrders()}
                title="Yenile"
              >
                <RefreshCw size={15} />
              </button>
            </div>
          </div>

          {/* Status Filter Pills */}
          <div className="history-stats-row">
            {[
              { key: 'all', label: 'Tümü', count: historyCounts.all },
              { key: 'created', label: 'Hazırlanıyor', count: historyCounts.created },
              { key: 'ready', label: 'Teslimata Hazır', count: historyCounts.ready },
              { key: 'delivered', label: 'Teslim Edildi', count: historyCounts.delivered },
              { key: 'cancelled', label: 'İptal', count: historyCounts.cancelled },
            ].map(pill => (
              <button
                key={pill.key}
                className={`history-stat-pill ${pill.key} ${historyActivePill === pill.key ? 'active' : ''}`}
                onClick={() => setHistoryActivePill(pill.key)}
              >
                {pill.label}
                <span style={{
                  background: 'rgba(0,0,0,0.12)',
                  padding: '1px 7px',
                  borderRadius: '20px',
                  fontSize: '10px'
                }}>{pill.count}</span>
              </button>
            ))}
          </div>

          {/* Orders Table */}
          <div className="history-table-wrap">
            {historyFilteredOrders.length === 0 ? (
              <div className="history-empty">
                <div className="history-empty-icon">📋</div>
                <div className="history-empty-title">Sipariş bulunamadı</div>
                <div className="history-empty-sub">
                  {historySearch || historyActivePill !== 'all'
                    ? 'Arama kriterlerinize uygun sipariş bulunamadı.'
                    : 'Şubenize ait henüz bir sipariş oluşturulmamış.'}
                </div>
              </div>
            ) : (
              <table className="history-table">
                <thead>
                  <tr>
                    <th>Sipariş Kodu</th>
                    <th>Müşteri</th>
                    <th>Telefon</th>
                    <th>Adres</th>
                    <th>Tutar</th>
                    <th>Teslimat Ücreti</th>
                    <th>Durum</th>
                    <th>Tarih</th>
                    <th>Ödeme</th>
                  </tr>
                </thead>
                <tbody>
                  {historyFilteredOrders.map(order => (
                    <tr key={order.id}>
                      <td>
                        <span style={{ fontWeight: 700, color: '#FF5722' }}>
                          #{order.orderCode}
                        </span>
                      </td>
                      <td>
                        <div style={{ fontWeight: 600, color: '#1E293B' }}>{order.customerName}</div>
                      </td>
                      <td style={{ color: '#64748B' }}>{order.customerPhone}</td>
                      <td style={{ color: '#64748B', maxWidth: 200, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {order.customerAddress || '—'}
                      </td>
                      <td>
                        <span style={{ fontWeight: 700, color: '#0F172A' }}>
                          {formatCurrency(order.orderAmount)}
                        </span>
                      </td>
                      <td style={{ color: '#64748B' }}>
                        {order.deliveryFee ? formatCurrency(order.deliveryFee) : '—'}
                      </td>
                      <td>
                        <span className={`history-status-badge ${order.status}`}>
                          {getStatusLabel(order.status)}
                        </span>
                      </td>
                      <td style={{ color: '#64748B', fontSize: '12px', whiteSpace: 'nowrap' }}>
                        {new Date(order.createdAt).toLocaleString('tr-TR', {
                          day: '2-digit', month: '2-digit', year: 'numeric',
                          hour: '2-digit', minute: '2-digit'
                        })}
                      </td>
                      <td>
                        <span style={{
                          fontSize: '11px', fontWeight: 600,
                          background: order.paymentCollectionType === 'PAID_ONLINE' ? '#EFF6FF' : '#FFF7ED',
                          color: order.paymentCollectionType === 'PAID_ONLINE' ? '#1D4ED8' : '#C2410C',
                          padding: '2px 8px', borderRadius: '4px'
                        }}>
                          {order.paymentCollectionType === 'PAID_ONLINE' ? 'Online' :
                           order.paymentCollectionType === 'CASH_ON_DELIVERY' ? 'Kapıda Nakit' :
                           order.paymentCollectionType === 'CARD_ON_DELIVERY' ? 'Kapıda Kart' :
                           order.paymentCollectionType}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      )}


      {/* ─── Main POS Workspace (hidden when HISTORY tab is active) ─── */}
      {activeTab !== 'HISTORY' && <div className="pos-workspace">
        
        {/* ─── Left Column (Dynamic based on Tab) ─── */}
        <div className="pos-column pos-column-left">
          
          {activeTab === 'TABLE' && (
            <>
              <div className="column-header">
                <span>Salon Planı</span>
                <select
                  value={activeTableRegion}
                  onChange={(e) => setActiveTableRegion(e.target.value)}
                  style={{ padding: '4px 8px', fontSize: '12px', border: '1px solid #CBD5E1', borderRadius: '6px' }}
                >
                  <option value="Zemin Kat">Zemin Kat</option>
                  <option value="Bahçe">Bahçe</option>
                  <option value="Teras">Teras</option>
                </select>
              </div>
              
              <div className="table-grid">
                {currentTables.map(table => (
                  <div
                    key={table.id}
                    className={`table-card ${table.status.toLowerCase()} ${selectedTableId === table.id ? 'selected' : ''}`}
                    onClick={() => handleTableSelect(table.id)}
                  >
                    <div className="table-name">{table.name}</div>
                    <div className={`table-badge ${table.status.toLowerCase()}`}>
                      {table.status === 'EMPTY' && 'Boş'}
                      {table.status === 'OCCUPIED' && 'Serviste'}
                      {table.status === 'BILL_PENDING' && 'Hesap'}
                      {table.status === 'RESERVED' && 'Rezerve'}
                    </div>
                    {table.startTime && (
                      <div className="table-time">🕒 {table.startTime}</div>
                    )}
                  </div>
                ))}
              </div>

              <div className="table-legends">
                <div className="legend-item"><span className="legend-dot" style={{ backgroundColor: '#10B981' }} /> Boş</div>
                <div className="legend-item"><span className="legend-dot" style={{ backgroundColor: '#F97316' }} /> Serviste</div>
                <div className="legend-item"><span className="legend-dot" style={{ backgroundColor: '#EF4444' }} /> Ödeme Bekliyor</div>
                <div className="legend-item"><span className="legend-dot" style={{ backgroundColor: '#94A3B8' }} /> Rezerve</div>
              </div>
            </>
          )}

          {activeTab === 'PICKUP' && (
            <>
              <div className="column-header">Gel-Al Siparişleri</div>
              <div className="pickup-left-container">
                <div style={{ fontWeight: 700, fontSize: '13px', color: '#475569' }}>Son Müşteriler</div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  {customers.slice(0, 3).map(cust => (
                    <div
                      key={cust.id}
                      className="recent-customer-card"
                      onClick={() => handleSelectRecentCustomer(cust)}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <div className="recent-avatar">{cust.name[0]}</div>
                        <div>
                          <div style={{ fontSize: '12px', fontWeight: 'bold' }}>{cust.name}</div>
                          <div style={{ fontSize: '10px', color: '#64748B' }}>{cust.phone}</div>
                        </div>
                      </div>
                      <PlusCircle size={14} style={{ color: '#FF5722' }} />
                    </div>
                  ))}
                </div>

                <hr style={{ border: 'none', borderTop: '1px solid #E2E8F0', margin: '6px 0' }} />

                <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  <div className="form-group">
                    <label className="form-label" style={{ fontSize: '11px' }}>Telefon</label>
                    <input
                      type="text"
                      className="form-input"
                      style={{ height: '32px', fontSize: '12px' }}
                      placeholder="0 (5xx) xxx xx xx"
                      value={pickupForm.customerPhone}
                      onChange={(e) => setPickupForm(p => ({ ...p, customerPhone: e.target.value }))}
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label" style={{ fontSize: '11px' }}>Teslim Alacak Kişi</label>
                    <input
                      type="text"
                      className="form-input"
                      style={{ height: '32px', fontSize: '12px' }}
                      placeholder="İsim Soyisim"
                      value={pickupForm.customerName}
                      onChange={(e) => setPickupForm(p => ({ ...p, customerName: e.target.value }))}
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label" style={{ fontSize: '11px' }}>Sipariş Notu</label>
                    <textarea
                      className="form-textarea"
                      style={{ minHeight: '50px', fontSize: '12px' }}
                      placeholder="Müşteri istekleri..."
                      value={pickupForm.notes}
                      onChange={(e) => setPickupForm(p => ({ ...p, notes: e.target.value }))}
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label" style={{ fontSize: '11px' }}>Tahmini Teslim Süresi</label>
                    <div className="time-select-grid">
                      {[15, 30, 45, 60].map(time => (
                        <button
                          key={time}
                          className={`time-select-btn ${pickupForm.prepTime === time ? 'active' : ''}`}
                          onClick={() => setPickupForm(p => ({ ...p, prepTime: time }))}
                        >
                          {time} dk
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="form-group">
                    <label className="form-label" style={{ fontSize: '11px' }}>Sipariş Durumu</label>
                    <select
                      className="form-select"
                      style={{ height: '32px', fontSize: '12px' }}
                      value={pickupForm.status}
                      onChange={(e) => setPickupForm(p => ({ ...p, status: e.target.value }))}
                    >
                      <option value="PREPARING">Hazırlanıyor</option>
                      <option value="READY">Hazır</option>
                      <option value="DELIVERED">Teslim Edildi</option>
                    </select>
                  </div>
                </div>
              </div>
            </>
          )}

          {activeTab === 'DELIVERY' && (
            <div className="delivery-list-container">
              <div className="column-header">Sipariş Listesi</div>
              
              <button className="new-delivery-btn" onClick={handleNewDeliveryClick}>
                <Phone size={14} /> Yeni Telefon Siparişi
              </button>

              <div className="delivery-groups">
                
                {/* 1. Yeni Sipariş */}
                <div>
                  <div className="delivery-group-title">
                    <span>Yeni Sipariş</span>
                    <span className="delivery-group-count">{deliveryOrdersGrouped.newOrders.length}</span>
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                    {deliveryOrdersGrouped.newOrders.map(order => (
                      <div
                        key={order.id}
                        className={`delivery-card ${selectedDeliveryId === order.id ? 'selected' : ''}`}
                        onClick={() => { setSelectedDeliveryId(order.id); setIsCreatingNewDelivery(false); }}
                      >
                        <div className="delivery-card-header">
                          <span className="delivery-code">#{order.orderCode}</span>
                          <span className="delivery-time-badge">
                            <Clock size={10} /> 2 dk
                          </span>
                        </div>
                        <div className="delivery-customer">{order.customerName}</div>
                        <div className="delivery-address">{order.customerAddress}</div>
                        <div className="delivery-card-footer">
                          <span className="delivery-price">{formatCurrency(order.totalAmount)}</span>
                          <span className="delivery-source-badge">Telefon</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* 2. Hazırlanıyor */}
                <div>
                  <div className="delivery-group-title">
                    <span>Hazırlanıyor</span>
                    <span className="delivery-group-count">{deliveryOrdersGrouped.preparing.length}</span>
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                    {deliveryOrdersGrouped.preparing.map(order => (
                      <div
                        key={order.id}
                        className={`delivery-card ${selectedDeliveryId === order.id ? 'selected' : ''}`}
                        onClick={() => { setSelectedDeliveryId(order.id); setIsCreatingNewDelivery(false); }}
                      >
                        <div className="delivery-card-header">
                          <span className="delivery-code">#{order.orderCode}</span>
                          <span className="delivery-time-badge">
                            <Clock size={10} /> 12 dk
                          </span>
                        </div>
                        <div className="delivery-customer">{order.customerName}</div>
                        <div className="delivery-address">{order.customerAddress}</div>
                        <div className="delivery-card-footer">
                          <span className="delivery-price">{formatCurrency(order.totalAmount)}</span>
                          <span className="delivery-source-badge">Telefon</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* 3. Teslimata Hazır / Sunuldu */}
                <div>
                  <div className="delivery-group-title">
                    <span>Teslimata Sunuldu</span>
                    <span className="delivery-group-count">{deliveryOrdersGrouped.ready.length}</span>
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                    {deliveryOrdersGrouped.ready.map(order => (
                      <div
                        key={order.id}
                        className={`delivery-card ${selectedDeliveryId === order.id ? 'selected' : ''}`}
                        onClick={() => { setSelectedDeliveryId(order.id); setIsCreatingNewDelivery(false); }}
                      >
                        <div className="delivery-card-header">
                          <span className="delivery-code">#{order.orderCode}</span>
                          <span className="delivery-time-badge">
                            <Clock size={10} /> Sunuldu
                          </span>
                        </div>
                        <div className="delivery-customer">{order.customerName}</div>
                        <div className="delivery-address">{order.customerAddress}</div>
                        <div className="delivery-card-footer">
                          <span className="delivery-price">{formatCurrency(order.totalAmount)}</span>
                          <span className="delivery-source-badge">Kurye Bekliyor</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* 4. Teslim Edildi */}
                <div>
                  <div className="delivery-group-title">
                    <span>Teslim Edildi</span>
                    <span className="delivery-group-count">{deliveryOrdersGrouped.delivered.length}</span>
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                    {deliveryOrdersGrouped.delivered.map(order => (
                      <div
                        key={order.id}
                        className={`delivery-card ${selectedDeliveryId === order.id ? 'selected' : ''}`}
                        onClick={() => { setSelectedDeliveryId(order.id); setIsCreatingNewDelivery(false); }}
                      >
                        <div className="delivery-card-header">
                          <span className="delivery-code">#{order.orderCode}</span>
                        </div>
                        <div className="delivery-customer">{order.customerName}</div>
                        <div className="delivery-card-footer">
                          <span className="delivery-price">{formatCurrency(order.totalAmount)}</span>
                          <span className="delivery-source-badge" style={{ backgroundColor: '#D1FAE5', color: '#065F46' }}>Tamamlandı</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

              </div>
            </div>
          )}

        </div>

        {/* ─── Middle Column (Product Selection Area) ─── */}
        <div className="pos-column pos-column-middle">
          
          <div className="middle-search-bar">
            {activeTab === 'DELIVERY' && isCreatingNewDelivery && (
              <div style={{ display: 'flex', gap: 6, marginRight: 'auto' }}>
                <button
                  className={`time-select-btn ${deliverySource === 'PHONE' ? 'active' : ''}`}
                  onClick={() => setDeliverySource('PHONE')}
                >
                  📞 Telefon
                </button>
                <button
                  className={`time-select-btn ${deliverySource === 'TRENDYOL' ? 'active' : ''}`}
                  onClick={() => setDeliverySource('TRENDYOL')}
                >
                  Trendyol
                </button>
                <button
                  className={`time-select-btn ${deliverySource === 'YEMEKSEPETI' ? 'active' : ''}`}
                  onClick={() => setDeliverySource('YEMEKSEPETI')}
                >
                  Yemeksepeti
                </button>
                <button
                  className={`time-select-btn ${deliverySource === 'GETIR' ? 'active' : ''}`}
                  onClick={() => setDeliverySource('GETIR')}
                >
                  Getir
                </button>
              </div>
            )}
            
            <div className="pos-search-input-wrapper">
              <Search className="pos-search-icon" size={16} />
              <input
                type="text"
                className="pos-search-input"
                placeholder="Ürün ara... (örn: tavuk döner, ayran, patates)"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>

            <button
              className={`fav-btn ${showFavoritesOnly ? 'active' : ''}`}
              onClick={() => setShowFavoritesOnly(prev => !prev)}
              title="Sıkça Tercih Edilenler"
            >
              ⭐
            </button>
          </div>

          <div className="category-tabs">
            {categories.map(cat => (
              <button
                key={cat.id}
                className={`category-tab ${selectedCategory === cat.id ? 'active' : ''}`}
                onClick={() => handleCategorySelect(cat.id)}
              >
                <span>{cat.icon}</span>
                <span>{cat.name}</span>
              </button>
            ))}
          </div>

          <div className="products-grid-container">
            {filteredProducts.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '40px 0', color: '#94A3B8' }}>
                <p style={{ fontSize: '14px', fontWeight: 600 }}>Eşleşen ürün bulunamadı.</p>
                <p style={{ fontSize: '12px' }}>Farklı bir arama yapmayı deneyin.</p>
              </div>
            ) : (
              <div className="products-grid">
                {filteredProducts.map(prod => (
                  <div key={prod.id} className="product-card">
                    <div className="product-img-wrapper">
                      <img src={prod.imageUrl} alt={prod.name} className="product-img" />
                    </div>
                    <div className="product-details">
                      <div className="product-title" title={prod.name}>{prod.name}</div>
                      <div className="product-price-row">
                        <span className="product-price">{formatCurrency(prod.price)}</span>
                        <button
                          className="product-add-btn"
                          onClick={() => handleProductAdd(prod)}
                          title="Sepete Ekle"
                        >
                          <Plus size={14} />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

        </div>

        {/* ─── Right Column (Active Basket/Cart) ─── */}
        <div className="pos-column pos-column-right">
          
          <div className="basket-container">
            
            {/* Contextual Header based on Order Type */}
            <div className="column-header" style={{ borderBottom: '1px solid #E2E8F0', backgroundColor: '#F8FAFC' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <ShoppingCart size={16} style={{ color: '#FF5722' }} />
                <span>
                  {activeTab === 'TABLE' && (selectedTableId ? `Aktif Sipariş — ${selectedTableId}` : 'Masa Seçin')}
                  {activeTab === 'PICKUP' && 'Gel-Al Sipariş Sepeti'}
                  {activeTab === 'DELIVERY' && (
                    isCreatingNewDelivery
                      ? 'Yeni Telefon Siparişi'
                      : selectedDeliveryId
                        ? `Sipariş Detayı (#PS-${backendOrders.find(o => o.id === selectedDeliveryId)?.orderCode || 'Seçildi'})`
                        : 'Sipariş Seçin veya Oluşturun'
                  )}
                </span>
              </div>
              
              {cart.length > 0 && (
                <button
                  style={{ color: '#EF4444', fontSize: '11px', fontWeight: 'bold' }}
                  onClick={handleClearCart}
                >
                  Sepeti Temizle
                </button>
              )}
            </div>

            {/* Stepper bar for Delivery New Order */}
            {activeTab === 'DELIVERY' && isCreatingNewDelivery && (
              <div className="step-bar">
                <div className={`step-item ${deliveryStep >= 1 ? 'active' : ''}`} onClick={() => setDeliveryStep(1)} style={{ cursor: 'pointer' }}>
                  <span className="step-num">1</span> Müşteri
                </div>
                <div className={`step-item ${deliveryStep >= 2 ? 'active' : ''}`} onClick={() => setDeliveryStep(2)} style={{ cursor: 'pointer' }}>
                  <span className="step-num">2</span> Ürünler
                </div>
                <div className={`step-item ${deliveryStep >= 3 ? 'active' : ''}`} onClick={() => setDeliveryStep(3)} style={{ cursor: 'pointer' }}>
                  <span className="step-num">3</span> Ödeme & Adres
                </div>
              </div>
            )}

            {/* Contextual Forms inside the cart panel */}
            {activeTab === 'DELIVERY' && isCreatingNewDelivery && deliveryStep === 1 && (
              <div style={{ padding: '16px', borderBottom: '1px solid #E2E8F0', backgroundColor: '#FFF' }}>
                <div style={{ fontWeight: 'bold', fontSize: '13px', marginBottom: 10, color: '#475569' }}>Müşteri Bilgileri</div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  <div className="form-group">
                    <label className="form-label" style={{ fontSize: '11px' }}>Müşteri Ara</label>
                    <select
                      className="form-select"
                      style={{ height: '32px', fontSize: '12px' }}
                      onChange={(e) => {
                        const cust = customers.find(c => c.id === e.target.value);
                        if (cust) handleDeliveryCustomerSelect(cust);
                      }}
                      defaultValue=""
                    >
                      <option value="" disabled>Kayıtlı Müşterilerden Seç...</option>
                      {customers.map(c => (
                        <option key={c.id} value={c.id}>{c.name} ({c.phone})</option>
                      ))}
                    </select>
                  </div>
                  <div className="form-grid">
                    <div className="form-group">
                      <label className="form-label required" style={{ fontSize: '11px' }}>Ad Soyad</label>
                      <input
                        type="text"
                        className="form-input"
                        style={{ height: '32px', fontSize: '12px' }}
                        value={deliveryForm.customerName}
                        onChange={(e) => setDeliveryForm(f => ({ ...f, customerName: e.target.value }))}
                        placeholder="Mehmet Yılmaz"
                      />
                    </div>
                    <div className="form-group">
                      <label className="form-label required" style={{ fontSize: '11px' }}>Telefon</label>
                      <input
                        type="text"
                        className="form-input"
                        style={{ height: '32px', fontSize: '12px' }}
                        value={deliveryForm.customerPhone}
                        onChange={(e) => setDeliveryForm(f => ({ ...f, customerPhone: e.target.value }))}
                        placeholder="0555 123 45 67"
                      />
                    </div>
                  </div>
                  <button
                    className="time-select-btn active"
                    style={{ width: '100%', marginTop: 4, height: '32px' }}
                    onClick={() => setDeliveryStep(2)}
                  >
                    Ürün Seçimine İlerle →
                  </button>
                </div>
              </div>
            )}

            {activeTab === 'DELIVERY' && isCreatingNewDelivery && deliveryStep === 3 && (
              <div style={{ padding: '16px', borderBottom: '1px solid #E2E8F0', backgroundColor: '#FFF', maxHeight: '300px', overflowY: 'auto' }}>
                <div style={{ fontWeight: 'bold', fontSize: '13px', marginBottom: 10, color: '#475569' }}>Teslimat & Ödeme Bilgileri</div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  <div className="form-grid">
                    <div className="form-group">
                      <label className="form-label required" style={{ fontSize: '11px' }}>Mahalle / Semt</label>
                      <input
                        type="text"
                        className="form-input"
                        style={{ height: '32px', fontSize: '12px' }}
                        value={deliveryForm.deliveryAddress.split(' ')[0] || 'Sancak Mah.'}
                        onChange={(e) => setDeliveryForm(f => ({ ...f, deliveryAddress: e.target.value }))}
                      />
                    </div>
                    <div className="form-group">
                      <label className="form-label required" style={{ fontSize: '11px' }}>Bölge</label>
                      <select
                        className="form-select"
                        style={{ height: '32px', fontSize: '12px' }}
                        value={deliveryForm.deliveryRegionId}
                        onChange={(e) => setDeliveryForm(f => ({ ...f, deliveryRegionId: e.target.value }))}
                      >
                        <option value="Bölge 1">Bölge 1</option>
                        <option value="Bölge 2">Bölge 2</option>
                        <option value="Bölge 3">Bölge 3</option>
                      </select>
                    </div>
                  </div>

                  <div className="form-group">
                    <label className="form-label required" style={{ fontSize: '11px' }}>Açık Adres</label>
                    <textarea
                      className="form-textarea"
                      style={{ minHeight: '50px', fontSize: '12px' }}
                      value={deliveryForm.deliveryAddress}
                      onChange={(e) => setDeliveryForm(f => ({ ...f, deliveryAddress: e.target.value }))}
                      placeholder="Adres detaylarını buraya girin..."
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label" style={{ fontSize: '11px' }}>Teslimat Notu</label>
                    <input
                      type="text"
                      className="form-input"
                      style={{ height: '32px', fontSize: '12px' }}
                      value={deliveryForm.deliveryNote}
                      onChange={(e) => setDeliveryForm(f => ({ ...f, deliveryNote: e.target.value }))}
                      placeholder="Örn: Zili çalmayın, kapıya bırakın."
                    />
                  </div>

                  <div className="form-grid">
                    <div className="form-group">
                      <label className="form-label" style={{ fontSize: '11px' }}>Ödeme Tipi</label>
                      <select
                        className="form-select"
                        style={{ height: '32px', fontSize: '12px' }}
                        value={deliveryForm.paymentType}
                        onChange={(e) => setDeliveryForm(f => ({ ...f, paymentType: e.target.value }))}
                      >
                        <option value="PAID_ONLINE">Online Ödeme</option>
                        <option value="CASH_ON_DELIVERY">Kapıda Nakit</option>
                        <option value="CARD_ON_DELIVERY">Kapıda Kredi Kartı</option>
                      </select>
                    </div>
                    <div className="form-group">
                      <label className="form-label" style={{ fontSize: '11px' }}>İndirim Tutarı</label>
                      <input
                        type="number"
                        className="form-input"
                        style={{ height: '32px', fontSize: '12px' }}
                        value={deliveryForm.discount}
                        onChange={(e) => setDeliveryForm(f => ({ ...f, discount: Number(e.target.value) }))}
                      />
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Seating layout info for Salon / Masa */}
            {activeTab === 'TABLE' && selectedTableId && (
              <div style={{ padding: '12px 16px', borderBottom: '1px solid #E2E8F0', backgroundColor: '#FFF', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
                  <span style={{ fontSize: '12px', fontWeight: 600 }}>Kişi Sayısı:</span>
                  <select
                    style={{ padding: '2px 8px', border: '1px solid #CBD5E1', borderRadius: '4px', fontSize: '12px' }}
                    value={currentTables.find(t => t.id === selectedTableId)?.activeCustomerCount || 2}
                    onChange={(e) => {
                      const count = Number(e.target.value);
                      const nextTables = currentTables.map(t => t.id === selectedTableId ? { ...t, activeCustomerCount: count } : t);
                      setTables(nextTables);
                      updateTablesMutation.mutate(nextTables);
                    }}
                  >
                    {[1, 2, 3, 4, 5, 6, 7, 8].map(n => (
                      <option key={n} value={n}>{n} Kişi</option>
                    ))}
                  </select>
                </div>
                <button
                  className="time-select-btn"
                  style={{ padding: '4px 8px', fontSize: '11px' }}
                  onClick={handleTableStatusToggle}
                >
                  Masa Değiştir/Taşı
                </button>
              </div>
            )}

            {/* Basket Items List */}
            <div className="basket-items">
              {cart.length === 0 ? (
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100%', color: '#94A3B8', gap: 8 }}>
                  <ShoppingCart size={40} style={{ opacity: 0.3 }} />
                  <span style={{ fontSize: '13px', fontWeight: 600 }}>Sepetiniz Boş</span>
                  <span style={{ fontSize: '11px', textAlign: 'center' }}>Orta panelden ürün seçerek sepeti doldurabilirsiniz.</span>
                </div>
              ) : (
                cart.map(item => (
                  <div key={item.productId} className="cart-item-row">
                    <div className="cart-item-info">
                      <div className="cart-item-name">{item.productName}</div>
                      <input
                        type="text"
                        className="cart-item-note-input"
                        placeholder="Ürün notu girin... (örn: Acısız olsun)"
                        value={item.note || ''}
                        onChange={(e) => handleCartItemNoteChange(item.productId, e.target.value)}
                      />
                    </div>
                    
                    <div className="cart-qty-control">
                      <button className="cart-qty-btn" onClick={() => handleCartQtyChange(item.productId, -1)}>
                        <Minus size={10} />
                      </button>
                      <span className="cart-qty-val">{item.quantity}</span>
                      <button className="cart-qty-btn" onClick={() => handleCartQtyChange(item.productId, 1)}>
                        <Plus size={10} />
                      </button>
                    </div>

                    <div className="cart-price">
                      {formatCurrency(item.totalPrice)}
                    </div>

                    <Trash2
                      size={14}
                      className="cart-item-delete"
                      onClick={() => handleCartItemDelete(item.productId)}
                    />
                  </div>
                ))
              )}
            </div>

            {/* Bill Summary Totals */}
            <div className="basket-details-area">
              <div className="totals-row">
                <span>Ara Toplam</span>
                <span>{formatCurrency(cartSubtotal)}</span>
              </div>
              {discountAmount > 0 && (
                <div className="totals-row" style={{ color: '#EF4444' }}>
                  <span>İndirim</span>
                  <span>-{formatCurrency(discountAmount)}</span>
                </div>
              )}
              {serviceFee > 0 && (
                <div className="totals-row">
                  <span>Hizmet / Servis Ücreti (%10)</span>
                  <span>{formatCurrency(serviceFee)}</span>
                </div>
              )}
              {deliveryFee > 0 && (
                <div className="totals-row">
                  <span>Paket Servis Ücreti</span>
                  <span>{formatCurrency(deliveryFee)}</span>
                </div>
              )}
              <div className="totals-row grand-total">
                <span>Genel Toplam</span>
                <span>{formatCurrency(cartGrandTotal)}</span>
              </div>
            </div>

            {/* Basket Action Buttons */}
            <div className="basket-actions">
              
              {activeTab === 'TABLE' && (
                <div className="basket-action-btn-row">
                  <button
                    className="btn btn-secondary"
                    style={{ fontSize: '13px', fontWeight: 'bold' }}
                    onClick={handleSaveTableOrder}
                    disabled={!selectedTableId}
                  >
                    <Save size={14} /> Siparişi Gönder
                  </button>
                  <button
                    className="btn btn-primary"
                    style={{ fontSize: '13px', fontWeight: 'bold', backgroundColor: '#8B5CF6' }}
                    onClick={handleCloseTable}
                    disabled={!selectedTableId || cart.length === 0}
                  >
                    <CheckCircle size={14} /> Ödemeye Geç / Kapat
                  </button>
                </div>
              )}

              {activeTab === 'PICKUP' && (
                <div className="basket-action-btn-row">
                  <button
                    className="btn btn-secondary"
                    style={{ fontSize: '13px', fontWeight: 'bold' }}
                    onClick={handleNewPickupOrder}
                  >
                    <Save size={14} /> Taslak Kaydet
                  </button>
                  <button
                    className="btn btn-primary"
                    style={{ fontSize: '13px', fontWeight: 'bold', backgroundColor: '#8B5CF6' }}
                    onClick={handleNewPickupOrder}
                  >
                    <Send size={14} /> Hazırlığa Gönder
                  </button>
                </div>
              )}

              {activeTab === 'DELIVERY' && (
                <>
                  {isCreatingNewDelivery ? (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                      <div className="basket-action-btn-row">
                        <button
                          className="btn btn-secondary"
                          style={{ fontSize: '12px' }}
                          onClick={() => setIsCreatingNewDelivery(false)}
                        >
                          İptal Et
                        </button>
                        <button
                          className="btn btn-secondary"
                          style={{ fontSize: '12px' }}
                        >
                          <Save size={12} /> Taslak Kaydet
                        </button>
                      </div>
                      <button
                        className="btn btn-primary"
                        style={{ fontSize: '14px', fontWeight: 800, height: '44px', width: '100%' }}
                        onClick={handleDeliverySubmit}
                        disabled={createOrderMutation.isPending || cart.length === 0}
                      >
                        {createOrderMutation.isPending ? 'Oluşturuluyor...' : 'Hazırlığa Gönder'}
                      </button>
                    </div>
                  ) : selectedDeliveryId ? (
                    (() => {
                      const order = backendOrders.find(o => o.id === selectedDeliveryId);
                      if (!order) return null;

                      return (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                          
                          <div style={{ padding: '8px 12px', backgroundColor: '#EFF6FF', borderRadius: '8px', border: '1px solid #BFDBFE', fontSize: '11.5px', color: '#1E40AF', marginBottom: 4 }}>
                            Durum: <b>{
                              order.status === 'CREATED' ? 'Hazırlanıyor / Alındı' :
                              order.status === 'READY_FOR_DISPATCH' ? 'Teslimata Sunuldu' :
                              order.status === 'ASSIGNED' ? 'Kurye Atandı' :
                              order.status === 'PICKED_UP' ? 'Kurye Yolda' :
                              order.status === 'DELIVERED' ? 'Teslim Edildi' :
                              order.status === 'CANCELLED' ? 'İptal Edildi' : 'Sorunlu'
                            }</b>
                          </div>

                          <div className="basket-action-btn-row">
                            {order.status === 'CREATED' && (
                              <button
                                className="btn btn-success"
                                style={{ gridColumn: 'span 2', fontSize: '13px', fontWeight: 'bold' }}
                                onClick={() => handleDeliverySubmitForDispatch(order.id)}
                                disabled={submitDispatchMutation.isPending}
                              >
                                <Play size={14} /> Teslimata Sun (Hazır)
                              </button>
                            )}

                            {['CREATED', 'READY_FOR_DISPATCH'].includes(order.status) && (
                              <button
                                className="btn btn-danger"
                                style={{ gridColumn: 'span 2', fontSize: '13px', fontWeight: 'bold' }}
                                onClick={() => handleDeliveryCancel(order.id)}
                                disabled={cancelOrderMutation.isPending}
                              >
                                <XCircle size={14} /> Siparişi İptal Et
                              </button>
                            )}
                          </div>
                        </div>
                      );
                    })()
                  ) : (
                    <div style={{ textAlign: 'center', color: '#94A3B8', fontSize: '12px', padding: '10px 0' }}>
                      Mevcut bir paket servis siparişini seçin veya yeni bir telefon siparişi başlatın.
                    </div>
                  )}
                </>
              )}

            </div>

          </div>

        </div>

      </div>}
    </div>
  );
}
