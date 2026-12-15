(function () {
  'use strict';

  angular.module('shrabanisCafeApp').controller('CustomerController', [
    '$scope', '$http', 'ToastService',
    function ($scope, $http, ToastService) {
      $scope.activeTab = 'menu';
      $scope.menuItems = [];
      $scope.categories = [
        'All',
        'Cha & Filter Kaapi',
        'Kolkata Bites & Toasties',
        'Hearty Mains & Bowls',
        'Mishti & Bakery'
      ];
      $scope.selectedCategory = 'All';
      $scope.searchQuery = '';
      $scope.vegOnly = false;

      $scope.cart = [];
      $scope.placingOrder = false;
      $scope.submittingBooking = false;

      $scope.seatingZones = [
        'Any Zone',
        'Teal Mural Booth',
        'Marigold Gallery Upstairs',
        'Canopy Garden Hall',
        'Brass Bar Counter'
      ];

      $scope.zoneCards = [
        {
          name: 'Teal Mural Booth',
          vibe: 'Peacock beams, hand-painted Rajasthani mural & warm bulbs',
          image: '/assets/images/cafe-teal-mural.jpg'
        },
        {
          name: 'Canopy Garden Hall',
          vibe: 'Pink & saffron fabric drapes with hanging greens',
          image: '/assets/images/cafe-canopy-hall.jpg'
        },
        {
          name: 'Marigold Gallery Upstairs',
          vibe: 'Turmeric-yellow multi-script typography staircase loft',
          image: '/assets/images/cafe-marigold-stairs.jpg'
        },
        {
          name: 'Brass Bar Counter',
          vibe: 'Folk elephant art, jali woodwork & candlelight brass',
          image: '/assets/images/cafe-heritage-decor.jpg'
        }
      ];

      $scope.cafeGallery = [
        {
          title: 'The Teal Mural Adda Room',
          caption: 'Our signature peacock-teal booths with hand-painted folk portraiture and warm Edison filaments.',
          image: '/assets/images/cafe-teal-mural.jpg'
        },
        {
          title: 'Draped Pink Canopy Hall',
          caption: 'Saffron & coral ceiling drapes above hanging pothos plants—ideal for group adda & celebrations.',
          image: '/assets/images/cafe-canopy-hall.jpg'
        },
        {
          title: 'Marigold Multi-Script Staircase',
          caption: 'Celebrating আনন্দ (Joy) & শেখা (Learn) across Bengali, Hindi, Tamil & Kannada scripts.',
          image: '/assets/images/cafe-marigold-stairs.jpg'
        },
        {
          title: 'Brass Lanterns & Heritage Folk Art',
          caption: 'Carved wooden jali screens, traditional elephant motifs & brass thali details.',
          image: '/assets/images/cafe-heritage-decor.jpg'
        }
      ];

      $scope.timeSlots = [
        '11:00 AM', '12:30 PM', '02:00 PM', '04:00 PM',
        '05:30 PM', '07:00 PM', '08:30 PM', '09:30 PM'
      ];

      var todayDate = new Date();
      todayDate.setHours(0, 0, 0, 0);
      var todayStr = todayDate.toISOString().split('T')[0];
      $scope.minDate = todayStr;

      $scope.orderForm = {
        orderType: 'Dine-In',
        seatingZone: 'Teal Mural Booth',
        tableNumber: '',
        customerPhone: ($scope.currentUser && $scope.currentUser.phone) || '',
        specialInstructions: ''
      };

      $scope.bookingForm = {
        seatingZone: 'Teal Mural Booth',
        date: todayDate,
        timeSlot: '07:00 PM',
        guests: 2,
        customerPhone: ($scope.currentUser && $scope.currentUser.phone) || '',
        occasion: 'Casual Adda',
        specialRequests: ''
      };

      $scope.myOrders = [];
      $scope.myBookings = [];

      $scope.setTab = function (tab) {
        $scope.activeTab = tab;
        if (tab === 'history') {
          $scope.loadCustomerHistory();
        }
      };

      $scope.$on('cafe:goHome', function () {
        $scope.activeTab = 'menu';
      });

      $scope.selectCategory = function (cat) {
        $scope.selectedCategory = cat;
      };

      $scope.loadMenu = function () {
        $http.get('/api/menu').then(function (res) {
          $scope.menuItems = res.data.items || [];
        });
      };

      $scope.loadCustomerHistory = function () {
        $http.get('/api/orders/my').then(function (res) {
          $scope.myOrders = res.data.orders || [];
        });
        $http.get('/api/bookings/my').then(function (res) {
          $scope.myBookings = res.data.bookings || [];
        });
      };

      $scope.filteredMenu = function () {
        var q = ($scope.searchQuery || '').toLowerCase().trim();
        return $scope.menuItems.filter(function (item) {
          if ($scope.selectedCategory !== 'All' && item.category !== $scope.selectedCategory) {
            return false;
          }
          if ($scope.vegOnly && !item.isVeg) {
            return false;
          }
          if (q) {
            var hay = (item.name + ' ' + item.description + ' ' + (item.bengaliTag || '')).toLowerCase();
            if (hay.indexOf(q) === -1) return false;
          }
          return true;
        });
      };

      // Cart Logic
      $scope.getItemCartQty = function (menuId) {
        for (var i = 0; i < $scope.cart.length; i++) {
          if ($scope.cart[i].menuItem === menuId) return $scope.cart[i].quantity;
        }
        return 0;
      };

      $scope.addToCart = function (item) {
        for (var i = 0; i < $scope.cart.length; i++) {
          if ($scope.cart[i].menuItem === item._id) {
            $scope.cart[i].quantity += 1;
            return;
          }
        }
        $scope.cart.push({
          menuItem: item._id,
          name: item.name,
          price: item.price,
          quantity: 1,
          isVeg: item.isVeg,
          image: $scope.getMenuImage(item)
        });
      };

      $scope.incrementCart = function (menuId) {
        for (var i = 0; i < $scope.cart.length; i++) {
          if ($scope.cart[i].menuItem === menuId) {
            $scope.cart[i].quantity += 1;
            return;
          }
        }
      };

      $scope.decrementCart = function (menuId) {
        for (var i = 0; i < $scope.cart.length; i++) {
          if ($scope.cart[i].menuItem === menuId) {
            $scope.cart[i].quantity -= 1;
            if ($scope.cart[i].quantity <= 0) {
              $scope.cart.splice(i, 1);
            }
            return;
          }
        }
      };

      $scope.clearCart = function () {
        $scope.cart = [];
      };

      $scope.cartCount = function () {
        return $scope.cart.reduce(function (sum, it) { return sum + it.quantity; }, 0);
      };

      $scope.cartSubtotal = function () {
        return $scope.cart.reduce(function (sum, it) { return sum + (it.price * it.quantity); }, 0);
      };

      $scope.cartGst = function () {
        return Math.round($scope.cartSubtotal() * 0.05);
      };

      $scope.cartTotal = function () {
        return $scope.cartSubtotal() + $scope.cartGst();
      };

      $scope.placeOrder = function () {
        if ($scope.cart.length === 0) return;
        $scope.placingOrder = true;

        var payload = {
          items: $scope.cart.map(function (it) {
            return { menuItem: it.menuItem, quantity: it.quantity };
          }),
          orderType: $scope.orderForm.orderType,
          seatingZone: $scope.orderForm.orderType === 'Takeaway' ? 'Brass Bar Counter' : $scope.orderForm.seatingZone,
          tableNumber: $scope.orderForm.orderType === 'Takeaway' ? 'Counter Pickup' : ($scope.orderForm.tableNumber || 'Unassigned'),
          customerPhone: $scope.orderForm.customerPhone,
          specialInstructions: $scope.orderForm.specialInstructions
        };

        $http.post('/api/orders', payload)
          .then(function (res) {
            ToastService.show(res.data.message || 'Order placed!', 'success');
            $scope.cart = [];
            $scope.orderForm.specialInstructions = '';
            $scope.loadCustomerHistory();
            $scope.activeTab = 'history';
          })
          .catch(function (err) {
            ToastService.show((err.data && err.data.message) || 'Could not place order.', 'error');
          })
          .finally(function () {
            $scope.placingOrder = false;
          });
      };

      $scope.submitBooking = function () {
        if (!$scope.bookingForm.date || !$scope.bookingForm.customerPhone) {
          ToastService.show('Please enter reservation date and contact phone number.', 'error');
          return;
        }
        $scope.submittingBooking = true;
        var formattedDate = ($scope.bookingForm.date instanceof Date)
          ? $scope.bookingForm.date.toISOString().split('T')[0]
          : String($scope.bookingForm.date);
        var payload = angular.extend({}, $scope.bookingForm, { date: formattedDate });
        $http.post('/api/bookings', payload)
          .then(function (res) {
            ToastService.show(res.data.message || 'Table request submitted!', 'success');
            $scope.bookingForm.specialRequests = '';
            $scope.loadCustomerHistory();
            $scope.activeTab = 'history';
          })
          .catch(function (err) {
            ToastService.show((err.data && err.data.message) || 'Could not book table.', 'error');
          })
          .finally(function () {
            $scope.submittingBooking = false;
          });
      };

      $scope.cancelMyOrder = function (ord) {
        $http.patch('/api/orders/' + ord._id + '/cancel')
          .then(function (res) {
            ToastService.show(res.data.message, 'info');
            $scope.loadCustomerHistory();
          })
          .catch(function (err) {
            ToastService.show((err.data && err.data.message) || 'Cannot cancel order.', 'error');
          });
      };

      $scope.cancelMyBooking = function (bk) {
        $http.patch('/api/bookings/' + bk._id + '/cancel')
          .then(function (res) {
            ToastService.show(res.data.message, 'info');
            $scope.loadCustomerHistory();
          })
          .catch(function (err) {
            ToastService.show((err.data && err.data.message) || 'Cannot cancel booking.', 'error');
          });
      };

      // Initial data load
      $scope.loadMenu();
      $scope.loadCustomerHistory();
    }
  ]);
})();
