from datetime import datetime, timedelta
import json

class TCASCache:
    """TCAS Cache System for Student Data"""
    
    def __init__(self, max_size=1000, ttl_hours=24):
        self.max_size = max_size
        self.ttl_hours = ttl_hours
        self.cache = {}  # {student_id: {'data': student_data, 'timestamp': datetime}}
        self.access_log = {}  # {student_id: last_access_timestamp}
    
    def set(self, key, value):
        """Add or update item in cache"""
        if len(self.cache) >= self.max_size:
            self._evict_lru()
        
        self.cache[key] = {
            'data': value,
            'timestamp': datetime.utcnow()
        }
        self.access_log[key] = datetime.utcnow()
    
    def get(self, key):
        """Get item from cache"""
        if key not in self.cache:
            return None
        
        cache_entry = self.cache[key]
        
        # Check if expired
        if self._is_expired(cache_entry['timestamp']):
            del self.cache[key]
            if key in self.access_log:
                del self.access_log[key]
            return None
        
        # Update access time
        self.access_log[key] = datetime.utcnow()
        return cache_entry['data']
    
    def delete(self, key):
        """Delete item from cache"""
        if key in self.cache:
            del self.cache[key]
        if key in self.access_log:
            del self.access_log[key]
    
    def clear(self):
        """Clear entire cache"""
        self.cache.clear()
        self.access_log.clear()
    
    def _is_expired(self, timestamp):
        """Check if cache entry is expired"""
        expiry_time = timestamp + timedelta(hours=self.ttl_hours)
        return datetime.utcnow() > expiry_time
    
    def _evict_lru(self):
        """Evict Least Recently Used item"""
        if not self.access_log:
            return
        
        lru_key = min(self.access_log, key=self.access_log.get)
        del self.cache[lru_key]
        del self.access_log[lru_key]
    
    def get_cache_stats(self):
        """Get cache statistics"""
        return {
            'size': len(self.cache),
            'max_size': self.max_size,
            'ttl_hours': self.ttl_hours,
            'items': list(self.cache.keys())
        }
