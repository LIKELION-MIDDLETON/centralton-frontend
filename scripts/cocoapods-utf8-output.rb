begin
  require "cocoapods/executable"

  module Pod
    module Executable
      class << self
        def reader(input, output)
          Thread.new do
            buf = String.new(encoding: Encoding::UTF_8)
            begin
              loop do
                chunk = input.readpartial(4096).dup.force_encoding(Encoding::UTF_8)
                buf << chunk
                loop do
                  string, separator, buf = buf.partition(/[\r\n]/)
                  if separator.empty?
                    buf = string
                    break
                  end
                  output << (string << separator).dup.force_encoding(Encoding::UTF_8)
                end
              end
            rescue EOFError, IOError
              output << (buf << $/).dup.force_encoding(Encoding::UTF_8) unless buf.empty?
            end
          end
        end
      end

      class Indenter < ::Array
        def <<(value)
          value = value.dup.force_encoding(Encoding::UTF_8) if value.encoding == Encoding::ASCII_8BIT
          super(value)
          io << "#{indent}#{value}" if io
        end
      end
    end
  end
rescue LoadError
  # CocoaPods may load its executable module after RUBYOPT processing.
end
