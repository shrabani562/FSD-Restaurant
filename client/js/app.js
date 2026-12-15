(function () {
  'use strict';

  var app = angular.module('shrabanisCafeApp', ['ngAnimate']);

  // Attach JWT Bearer token to all /api requests
  app.factory('AuthInterceptor', ['$window', function ($window) {
    return {
      request: function (config) {
        if (config.url && config.url.indexOf('/api/') === 0) {
          var token = $window.localStorage.getItem('sc_token');
          if (token) {
            config.headers.Authorization = 'Bearer ' + token;
          }
        }
        return config;
      }
    };
  }]);

  app.config(['$httpProvider', function ($httpProvider) {
    $httpProvider.interceptors.push('AuthInterceptor');
  }]);

  // Toast Notification Service
  app.service('ToastService', ['$timeout', function ($timeout) {
    var self = this;
    self.toasts = [];
    var counter = 0;

    self.show = function (text, type) {
      var id = ++counter;
      self.toasts.push({ id: id, text: text, type: type || 'info' });
      $timeout(function () {
        self.dismiss(id);
      }, 4500);
    };

    self.dismiss = function (id) {
      for (var i = 0; i < self.toasts.length; i++) {
        if (self.toasts[i].id === id) {
          self.toasts.splice(i, 1);
          break;
        }
      }
    };
  }]);

  // Auth Session Service
  app.service('AuthService', ['$http', '$window', function ($http, $window) {
    var self = this;

    self.getToken = function () {
      return $window.localStorage.getItem('sc_token');
    };

    self.getStoredUser = function () {
      try {
        var raw = $window.localStorage.getItem('sc_user');
        return raw ? JSON.parse(raw) : null;
      } catch (e) {
        return null;
      }
    };

    self.saveSession = function (token, user) {
      $window.localStorage.setItem('sc_token', token);
      $window.localStorage.setItem('sc_user', JSON.stringify(user));
    };

    self.clearSession = function () {
      $window.localStorage.removeItem('sc_token');
      $window.localStorage.removeItem('sc_user');
    };

    self.register = function (payload) {
      return $http.post('/api/auth/register', payload);
    };

    self.login = function (payload) {
      return $http.post('/api/auth/login', payload);
    };

    self.fetchMe = function () {
      return $http.get('/api/auth/me');
    };
  }]);

  // Root MainController
  app.controller('MainController', [
    '$scope', 'AuthService', 'ToastService',
    function ($scope, AuthService, ToastService) {
      $scope.toasts = ToastService.toasts;
      $scope.dismissToast = ToastService.dismiss;
      $scope.currentUser = AuthService.getStoredUser();

      // Verify stored token on boot
      if (AuthService.getToken()) {
        AuthService.fetchMe()
          .then(function (res) {
            $scope.currentUser = res.data.user;
            AuthService.saveSession(AuthService.getToken(), res.data.user);
          })
          .catch(function () {
            AuthService.clearSession();
            $scope.currentUser = null;
          });
      }

      $scope.onAuthenticated = function (token, user) {
        AuthService.saveSession(token, user);
        $scope.currentUser = user;
      };

      $scope.logout = function () {
        AuthService.clearSession();
        $scope.currentUser = null;
        ToastService.show('Signed out cleanly. See you soon at Shrabani\'s Cafe!', 'info');
      };

      $scope.goHome = function () {
        $scope.$broadcast('cafe:goHome');
      };

      var CATEGORY_FALLBACK_IMAGES = {
        'Cha & Filter Kaapi': '/assets/images/food/kullad-masala-chai.jpg',
        'Kolkata Bites & Toasties': '/assets/images/food/gondhoraj-chicken-cutlet.jpg',
        'Hearty Mains & Bowls': '/assets/images/food/kosha-mangsho-luchi.jpg',
        'Mishti & Bakery': '/assets/images/food/nolen-gur-baked-cheesecake.jpg'
      };

      $scope.getMenuImage = function (item) {
        if (!item) return CATEGORY_FALLBACK_IMAGES['Cha & Filter Kaapi'];
        if (item.image && item.image.trim()) return item.image.trim();
        return CATEGORY_FALLBACK_IMAGES[item.category] || CATEGORY_FALLBACK_IMAGES['Cha & Filter Kaapi'];
      };
    }
  ]);
})();
