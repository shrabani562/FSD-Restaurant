(function () {
  'use strict';

  angular.module('shrabanisCafeApp').controller('AuthPortalController', [
    '$scope', 'AuthService', 'ToastService',
    function ($scope, AuthService, ToastService) {
      $scope.customerTab = 'login';
      $scope.loadingCustomer = false;
      $scope.loadingAdmin = false;
      $scope.customerError = '';
      $scope.adminError = '';

      $scope.customerLogin = { email: '', password: '' };
      $scope.customerReg = { name: '', email: '', phone: '', password: '' };
      $scope.adminLogin = { email: '', password: '' };

      $scope.switchCustomerTab = function (tab) {
        $scope.customerTab = tab;
        $scope.customerError = '';
      };

      $scope.loginCustomer = function () {
        $scope.customerError = '';
        if (!$scope.customerLogin.email || !$scope.customerLogin.password) {
          $scope.customerError = 'Please enter both email and password.';
          return;
        }
        $scope.loadingCustomer = true;
        AuthService.login({
          email: $scope.customerLogin.email,
          password: $scope.customerLogin.password,
          expectedRole: 'customer'
        })
          .then(function (res) {
            ToastService.show(res.data.message || 'Welcome back to Shrabani\'s Cafe!', 'success');
            $scope.onAuthenticated(res.data.token, res.data.user);
          })
          .catch(function (err) {
            $scope.customerError = (err.data && err.data.message) || 'Could not sign in.';
          })
          .finally(function () {
            $scope.loadingCustomer = false;
          });
      };

      $scope.registerCustomer = function () {
        $scope.customerError = '';
        if (!$scope.customerReg.name || !$scope.customerReg.email || !$scope.customerReg.password) {
          $scope.customerError = 'Please fill in your name, email, and password (min 6 characters).';
          return;
        }
        $scope.loadingCustomer = true;
        AuthService.register($scope.customerReg)
          .then(function (res) {
            ToastService.show(res.data.message || 'Account created!', 'success');
            $scope.onAuthenticated(res.data.token, res.data.user);
          })
          .catch(function (err) {
            $scope.customerError = (err.data && err.data.message) || 'Registration failed.';
          })
          .finally(function () {
            $scope.loadingCustomer = false;
          });
      };

      $scope.loginAdmin = function () {
        $scope.adminError = '';
        if (!$scope.adminLogin.email || !$scope.adminLogin.password) {
          $scope.adminError = 'Please enter admin email and password.';
          return;
        }
        $scope.loadingAdmin = true;
        AuthService.login({
          email: $scope.adminLogin.email,
          password: $scope.adminLogin.password,
          expectedRole: 'admin'
        })
          .then(function (res) {
            ToastService.show('Admin Console unlocked. Namaste, ' + res.data.user.name + '!', 'success');
            $scope.onAuthenticated(res.data.token, res.data.user);
          })
          .catch(function (err) {
            $scope.adminError = (err.data && err.data.message) || 'Admin authentication failed.';
          })
          .finally(function () {
            $scope.loadingAdmin = false;
          });
      };
    }
  ]);
})();
