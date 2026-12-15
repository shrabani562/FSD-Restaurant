(function () {
  'use strict';

  angular.module('shrabanisCafeApp').controller('AdminController', [
    '$scope', '$http', 'ToastService',
    function ($scope, $http, ToastService) {
      $scope.adminTab = 'orders';
      $scope.orders = [];
      $scope.stats = {};
      $scope.bookings = [];
      $scope.menuItems = [];

      $scope.orderStatusFilters = ['All', 'Pending', 'Confirmed', 'Preparing', 'Ready', 'Completed', 'Cancelled'];
      $scope.editableStatuses = ['Pending', 'Confirmed', 'Preparing', 'Ready', 'Completed', 'Cancelled'];
      $scope.orderStatusFilter = 'All';
      $scope.orderSearch = '';

      $scope.editingOrder = null;
      $scope.addMenuSelection = '';
      $scope.savingOrder = false;

      $scope.newDish = {
        name: '',
        bengaliTag: '',
        category: 'Kolkata Bites & Toasties',
        price: 180,
        description: '',
        image: '',
        isVeg: true,
        isBestseller: false
      };

      $scope.setAdminTab = function (tab) {
        $scope.adminTab = tab;
        if (tab === 'orders') $scope.loadAllOrders();
        if (tab === 'bookings') $scope.loadAllBookings();
        if (tab === 'menu') $scope.loadMenuItems();
      };

      $scope.$on('cafe:goHome', function () {
        $scope.setAdminTab('orders');
      });

      $scope.filterOrdersByStatus = function (st) {
        $scope.orderStatusFilter = st;
        $scope.loadAllOrders();
      };

      $scope.loadAllOrders = function () {
        var params = [];
        if ($scope.orderStatusFilter && $scope.orderStatusFilter !== 'All') {
          params.push('status=' + encodeURIComponent($scope.orderStatusFilter));
        }
        if ($scope.orderSearch && $scope.orderSearch.trim()) {
          params.push('q=' + encodeURIComponent($scope.orderSearch.trim()));
        }
        var url = '/api/orders' + (params.length ? '?' + params.join('&') : '');

        $http.get(url).then(function (res) {
          $scope.orders = res.data.orders || [];
          $scope.stats = res.data.stats || {};
        });
      };

      $scope.loadAllBookings = function () {
        $http.get('/api/bookings').then(function (res) {
          $scope.bookings = res.data.bookings || [];
        });
      };

      $scope.loadMenuItems = function () {
        $http.get('/api/menu').then(function (res) {
          $scope.menuItems = res.data.items || [];
        });
      };

      $scope.quickUpdateOrderStatus = function (ord) {
        $http.put('/api/orders/' + ord._id, { status: ord.status })
          .then(function (res) {
            ToastService.show(res.data.message, 'success');
            $scope.loadAllOrders();
          })
          .catch(function (err) {
            ToastService.show((err.data && err.data.message) || 'Failed to update status.', 'error');
            $scope.loadAllOrders();
          });
      };

      $scope.deleteOrder = function (ord) {
        if (!window.confirm('Delete order ' + ord.orderNumber + ' permanently?')) return;
        $http.delete('/api/orders/' + ord._id)
          .then(function (res) {
            ToastService.show(res.data.message, 'info');
            $scope.loadAllOrders();
          })
          .catch(function (err) {
            ToastService.show((err.data && err.data.message) || 'Failed to delete order.', 'error');
          });
      };

      // Review & Modify Order Modal
      $scope.openModifyOrderModal = function (ord) {
        $scope.editingOrder = angular.copy(ord);
        $scope.addMenuSelection = '';
        if ($scope.menuItems.length === 0) {
          $scope.loadMenuItems();
        }
      };

      $scope.closeModifyModal = function () {
        $scope.editingOrder = null;
      };

      $scope.changeEditQty = function (index, delta) {
        var item = $scope.editingOrder.items[index];
        if (!item) return;
        item.quantity += delta;
        if (item.quantity < 1) {
          item.quantity = 1;
        }
      };

      $scope.removeEditItem = function (index) {
        if ($scope.editingOrder.items.length <= 1) {
          ToastService.show('An order must have at least one item. Cancel the order instead if needed.', 'error');
          return;
        }
        $scope.editingOrder.items.splice(index, 1);
      };

      $scope.addItemToEditingOrder = function () {
        if (!$scope.addMenuSelection) return;
        var foundMenu = null;
        for (var i = 0; i < $scope.menuItems.length; i++) {
          if ($scope.menuItems[i]._id === $scope.addMenuSelection) {
            foundMenu = $scope.menuItems[i];
            break;
          }
        }
        if (!foundMenu) return;

        for (var j = 0; j < $scope.editingOrder.items.length; j++) {
          var existing = $scope.editingOrder.items[j];
          var existingId = existing.menuItem && existing.menuItem._id ? existing.menuItem._id : existing.menuItem;
          if (existingId === foundMenu._id) {
            existing.quantity += 1;
            $scope.addMenuSelection = '';
            return;
          }
        }

        $scope.editingOrder.items.push({
          menuItem: foundMenu._id,
          name: foundMenu.name,
          price: foundMenu.price,
          quantity: 1,
          isVeg: foundMenu.isVeg
        });
        $scope.addMenuSelection = '';
      };

      $scope.editSubtotal = function () {
        if (!$scope.editingOrder || !$scope.editingOrder.items) return 0;
        return $scope.editingOrder.items.reduce(function (sum, it) {
          return sum + (it.price * it.quantity);
        }, 0);
      };

      $scope.editGst = function () {
        return Math.round($scope.editSubtotal() * 0.05);
      };

      $scope.editTotal = function () {
        return $scope.editSubtotal() + $scope.editGst();
      };

      $scope.saveModifiedOrder = function () {
        if (!$scope.editingOrder) return;
        $scope.savingOrder = true;

        var payload = {
          status: $scope.editingOrder.status,
          orderType: $scope.editingOrder.orderType,
          tableNumber: $scope.editingOrder.tableNumber,
          seatingZone: $scope.editingOrder.seatingZone,
          specialInstructions: $scope.editingOrder.specialInstructions,
          adminNote: $scope.editingOrder.adminNote,
          items: $scope.editingOrder.items.map(function (it) {
            return {
              menuItem: it.menuItem && it.menuItem._id ? it.menuItem._id : it.menuItem,
              quantity: it.quantity
            };
          })
        };

        $http.put('/api/orders/' + $scope.editingOrder._id, payload)
          .then(function (res) {
            ToastService.show(res.data.message || 'Order updated!', 'success');
            $scope.editingOrder = null;
            $scope.loadAllOrders();
          })
          .catch(function (err) {
            ToastService.show((err.data && err.data.message) || 'Failed to save modifications.', 'error');
          })
          .finally(function () {
            $scope.savingOrder = false;
          });
      };

      // Reservations
      $scope.saveBookingUpdate = function (bk) {
        $http.put('/api/bookings/' + bk._id, {
          status: bk.status,
          assignedTable: bk.assignedTable,
          adminNote: bk.adminNote
        })
          .then(function (res) {
            ToastService.show(res.data.message, 'success');
            $scope.loadAllBookings();
          })
          .catch(function (err) {
            ToastService.show((err.data && err.data.message) || 'Failed to update booking.', 'error');
          });
      };

      // Menu Management
      $scope.createMenuItem = function () {
        $http.post('/api/menu', $scope.newDish)
          .then(function (res) {
            ToastService.show(res.data.message, 'success');
            $scope.newDish = {
              name: '',
              bengaliTag: '',
              category: 'Kolkata Bites & Toasties',
              price: 180,
              description: '',
              image: '',
              isVeg: true,
              isBestseller: false
            };
            $scope.loadMenuItems();
          })
          .catch(function (err) {
            ToastService.show((err.data && err.data.message) || 'Could not add menu item.', 'error');
          });
      };

      $scope.toggleDishAvailability = function (m) {
        $http.put('/api/menu/' + m._id, { available: !m.available })
          .then(function (res) {
            ToastService.show(res.data.message, 'info');
            $scope.loadMenuItems();
          });
      };

      $scope.saveDishPrice = function (m) {
        $http.put('/api/menu/' + m._id, { price: m.price })
          .then(function (res) {
            ToastService.show(res.data.message, 'success');
            $scope.loadMenuItems();
          });
      };

      // Initial loads
      $scope.loadAllOrders();
      $scope.loadAllBookings();
      $scope.loadMenuItems();
    }
  ]);
})();
