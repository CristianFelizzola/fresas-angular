import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class WhatsappService {
  private phoneNumber = '573117995491';
  
  sendOrder(order: any) {
    let message = `Hola, quiero hacer un pedido de fresas con crema:\n\n`;
    
    if (order.customerName) {
      message += `👤 *Cliente:* ${order.customerName}\n\n`;
    }
    
    order.cart.forEach((item: any, index: number) => {
      message += `🍓 *VASO ${index + 1} (${item.size.name})*\n`;
      if (item.sauce) {
        message += `   🍯 Salsa: ${item.sauce.name}\n`;
      }
      if (item.toppings && item.toppings.length > 0) {
        const tops = item.toppings.map((t: any) => t.name).join(', ');
        message += `   🍫 Toppings: ${tops}\n`;
      }
      message += `   💵 Valor: $${item.subtotal.toLocaleString()} COP\n\n`;
    });

    if (order.needsDelivery) {
      message += `--------------------------\n`;
      message += `🛵 *DATOS DE ENTREGA*\n`;
      message += `📍 Dirección: ${order.address}\n`;
      if (order.reference) {
        message += `📍 Referencia: ${order.reference}\n`;
      }
      message += `🚚 Domicilio: $${order.deliveryCost.toLocaleString()} COP\n`;
    } else {
      message += `--------------------------\n`;
      message += `🏬 *YO PASO POR ELLA*\n`;
    }
    
    message += `\n💰 *TOTAL A PAGAR: $${order.total.toLocaleString()} COP*\n`;
    message += `--------------------------\n`;
    message += `¡Muchas gracias! Espero mi pedido con ansias.`;

    const encodedMessage = encodeURIComponent(message);
    const url = `https://wa.me/${this.phoneNumber}?text=${encodedMessage}`;
    window.open(url, '_blank');
  }
}
