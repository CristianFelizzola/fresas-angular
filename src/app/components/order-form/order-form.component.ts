import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { WhatsappService } from '../../services/whatsapp.service';

@Component({
  selector: 'app-order-form',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './order-form.html',
  styleUrls: ['./order-form.css']
})
export class OrderFormComponent implements OnInit {
  private whatsappService = inject(WhatsappService);

  sizes = [
    { id: 'large', name: 'Grande (12oz)', price: 14000, image: '/12oz.jpeg' },
    { id: 'small', name: 'Pequeña (6oz)', price: 6000, image: '/6oz.jpeg' }
  ];

  sauceOptions = [
    { id: 's1', name: 'Leche Condensada', image: '/condensada.jpg', emoji: '🥛' },
    { id: 's2', name: 'Arequipe', image: '/arequipe.webp', emoji: '🍯' },
    { id: 's3', name: 'Salsa de Chocolate', image: '/chocolate.jpg', emoji: '🍫' }
  ];

  toppingOptions = [
    { id: 'top1', name: 'Leche en polvo', price: 1000, emoji: '🥛', image: '/leche en polvo.jpg' },
    { id: 'top2', name: 'Quipitos', price: 1000, emoji: '💥', image: '/quipitos.png' },
    { id: 'top3', name: 'Piazza', price: 1000, emoji: '🥖', image: '/piazza.jpg' },
    { id: 'top4', name: 'Oreo', price: 1000, emoji: '🍪', image: '/oreo.jpg' },
    { id: 'top5', name: 'Cocosette', price: 2000, emoji: '🥥', image: '/cocosette.webp' },
    { id: 'top6', name: 'Burbujet', price: 2000, emoji: '🫧', image: '/Burbujet.jpg' },
    { id: 'top7', name: 'Chocoramo', price: 2000, emoji: '🍰', image: '/chocorramo.jpg' },
    { id: 'top8', name: 'Oblea', price: 2000, emoji: '🥞', image: '/oblea.jpg' }
  ];

  // Wizard Flow
  currentStep: number = 1;

  // Store Status
  isStoreOpen = true; // 🔴 CAMBIA ESTO A 'false' PARA CERRAR LA TIENDA

  // Current Item State
  selectedSize: any = null;
  selectedSauces: any[] = [];
  selectedToppings: any[] = [];
  currentItemTotal = signal(0);

  // Order State
  orderSubmitted = false;

  // Cart State
  cart: any[] = [];
  cartSubtotal = signal(0);
  finalTotal = signal(0);

  // Delivery State
  customerName = '';
  needsDelivery = false;
  address = '';
  reference = '';
  deliveryCost = 2000;

  ngOnInit() {
    this.calculateCurrentTotal();
    this.calculateCartTotal();
  }

  onSizeChange(size: any) {
    this.selectedSize = size;
    this.calculateCurrentTotal();
    this.currentStep = 2; // Auto-avanza a salsas
  }

  toggleSauce(sauce: any) {
    if (this.selectedSauces.some(s => s.id === sauce.id)) {
      this.selectedSauces = [];
    } else {
      this.selectedSauces = [sauce];
      this.currentStep = 3; // Auto-avanza a toppings tras elegir
    }
    this.calculateCurrentTotal();
  }

  toggleTopping(topping: any) {
    const index = this.selectedToppings.findIndex((t: any) => t.id === topping.id);
    if (index > -1) {
      this.selectedToppings.splice(index, 1);
    } else {
      this.selectedToppings.push(topping);
    }
    this.calculateCurrentTotal();
  }

  isSauceSelected(sauce: any) {
    return this.selectedSauces.some(s => s.id === sauce.id);
  }

  isToppingSelected(topping: any) {
    return this.selectedToppings.some((t: any) => t.id === topping.id);
  }

  calculateCurrentTotal() {
    let currentTotal = this.selectedSize ? this.selectedSize.price : 0;
    for (let topping of this.selectedToppings) {
      currentTotal += topping.price;
    }
    this.currentItemTotal.set(currentTotal);
  }

  addToCart() {
    if (!this.selectedSize) return;
    const item = {
      size: this.selectedSize,
      sauce: this.selectedSauces.length > 0 ? this.selectedSauces[0] : null,
      toppings: [...this.selectedToppings],
      subtotal: this.currentItemTotal()
    };

    this.cart.push(item);
    this.calculateCartTotal();

    // Reset form for next item
    this.selectedSize = null;
    this.selectedSauces = [];
    this.selectedToppings = [];
    this.calculateCurrentTotal();
    this.currentStep = 1; // Volver al inicio después de agregar
  }

  nextStep() {
    if (this.currentStep < 3) {
      this.currentStep++;
    }
  }

  prevStep() {
    if (this.currentStep > 1) {
      this.currentStep--;
    }
  }

  removeFromCart(index: number) {
    this.cart.splice(index, 1);
    this.calculateCartTotal();
  }

  calculateCartTotal() {
    let sum = 0;
    for (let item of this.cart) {
      sum += item.subtotal;
    }
    this.cartSubtotal.set(sum);

    let total = sum;
    if (this.needsDelivery) {
      total += this.deliveryCost;
    }
    this.finalTotal.set(total);
  }

  submitOrder() {
    if (!this.customerName.trim()) {
      alert("Por favor dinos tu nombre o para quién es el pedido.");
      return;
    }

    if (this.cart.length === 0) {
      alert("Tu pedido está vacío. Agrega al menos un vaso.");
      return;
    }

    if (this.needsDelivery) {
      if (!this.address.trim() || !this.reference.trim()) {
        alert("Por favor completa tu dirección y una referencia para el domicilio.");
        return;
      }
    }

    const order = {
      customerName: this.customerName,
      cart: this.cart,
      needsDelivery: this.needsDelivery,
      address: this.address,
      reference: this.reference,
      deliveryCost: this.deliveryCost,
      subtotal: this.cartSubtotal(),
      total: this.finalTotal()
    };
    this.whatsappService.sendOrder(order);

    // Mostrar pantalla de éxito y limpiar carrito
    this.orderSubmitted = true;
    this.cart = [];
    this.customerName = '';
    this.needsDelivery = false;
    this.address = '';
    this.reference = '';
    this.calculateCartTotal();
  }

  resetOrder() {
    this.orderSubmitted = false;
    this.selectedSize = null;
    this.selectedSauces = [];
    this.selectedToppings = [];
    this.calculateCurrentTotal();
  }
}
